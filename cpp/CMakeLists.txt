cmake_minimum_required(VERSION 3.20)
project(TinyCalcCpp LANGUAGES CXX)

option(TINYCALC_BUILD_API "Build the native HTTP server" OFF)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# An operation file supplies make_<filename>(); the generated catalog references it explicitly.
file(GLOB operation_sources CONFIGURE_DEPENDS "${CMAKE_CURRENT_SOURCE_DIR}/core/operations/*.cpp")
list(SORT operation_sources)
if(NOT operation_sources)
    message(FATAL_ERROR "Add at least one operation to core/operations.")
endif()
set(factory_declarations "")
set(factory_calls "")
foreach(source IN LISTS operation_sources)
    get_filename_component(stem "${source}" NAME_WE)
    if(NOT stem MATCHES "^[a-z][a-z0-9_]*$")
        message(FATAL_ERROR "Invalid operation filename: ${stem}.cpp")
    endif()
    string(APPEND factory_declarations "Operation make_${stem}();\n")
    string(APPEND factory_calls "        make_${stem}(),\n")
endforeach()
configure_file(core/catalog.cpp.in generated/catalog.cpp @ONLY)

add_library(tinycalc_core core/evaluate.cpp "${CMAKE_CURRENT_BINARY_DIR}/generated/catalog.cpp" ${operation_sources})
target_include_directories(tinycalc_core PUBLIC core)
target_compile_options(tinycalc_core PRIVATE -Wall -Wextra -Wpedantic)

# Copy only the portable JSON headers for the WebAssembly compiler, not the host sysroot.
find_path(TINYCALC_JSON_INCLUDE nlohmann/json.hpp HINTS /usr/include /usr/local/include REQUIRED NO_CMAKE_FIND_ROOT_PATH)
if(EMSCRIPTEN)
    file(COPY "${TINYCALC_JSON_INCLUDE}/nlohmann" DESTINATION "${CMAKE_CURRENT_BINARY_DIR}/include")
    set(TINYCALC_JSON_INCLUDE "${CMAKE_CURRENT_BINARY_DIR}/include")
    target_compile_options(tinycalc_core PRIVATE -fexceptions)
endif()

add_library(tinycalc_wire common/wire.cpp)
target_include_directories(tinycalc_wire PUBLIC common)
target_include_directories(tinycalc_wire SYSTEM PUBLIC "${TINYCALC_JSON_INCLUDE}")
target_link_libraries(tinycalc_wire PUBLIC tinycalc_core)

if(EMSCRIPTEN)
    add_executable(tinycalc_wasm wasm/bridge.cpp)
    target_link_libraries(tinycalc_wasm PRIVATE tinycalc_wire)
    target_compile_options(tinycalc_wire PRIVATE -fexceptions)
    target_compile_options(tinycalc_wasm PRIVATE -fexceptions)
    target_link_options(tinycalc_wasm PRIVATE
        --no-entry -fexceptions
        "-sMODULARIZE=1" "-sEXPORT_ES6=1" "-sENVIRONMENT=web,worker"
        "-sALLOW_MEMORY_GROWTH=1" "-sFILESYSTEM=0"
        "-sEXPORTED_FUNCTIONS=['_tinycalc_catalog','_tinycalc_calculate','_malloc','_free']"
        "-sEXPORTED_RUNTIME_METHODS=['cwrap']")
    set_target_properties(tinycalc_wasm PROPERTIES OUTPUT_NAME tinycalc SUFFIX ".mjs")
else()
    add_executable(tinycalc cli/main.cpp)
    target_link_libraries(tinycalc PRIVATE tinycalc_wire)
    add_custom_target(validate_catalog ALL COMMAND "$<TARGET_FILE:tinycalc>" help DEPENDS tinycalc
        COMMENT "Validating registered TinyCalc operations" VERBATIM)
    add_custom_target(cli DEPENDS validate_catalog)

    if(TINYCALC_BUILD_API)
        find_package(PkgConfig REQUIRED)
        pkg_check_modules(HTTPLIB REQUIRED IMPORTED_TARGET cpp-httplib)
        add_executable(tinycalc_api api/main.cpp)
        target_link_libraries(tinycalc_api PRIVATE tinycalc_wire PkgConfig::HTTPLIB)
        add_custom_target(api DEPENDS tinycalc_api)
    endif()

    include(CTest)
    if(BUILD_TESTING)
        add_executable(tinycalc_core_test tests/core.cpp)
        target_link_libraries(tinycalc_core_test PRIVATE tinycalc_core)
        add_test(NAME core COMMAND tinycalc_core_test)
    endif()
endif()
