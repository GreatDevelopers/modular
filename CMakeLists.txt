cmake_minimum_required(VERSION 3.20)
project(TinyCalc LANGUAGES CXX)

include(CTest)

# Keep root CMake build files separate from standalone C++ build directories.
if(EMSCRIPTEN)
    set(CMAKE_RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/cpp-wasm")
else()
    option(TINYCALC_BUILD_API "Build the native HTTP server" ON)
    set(CMAKE_RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/cpp-native")
endif()
add_subdirectory(cpp cpp-project)
