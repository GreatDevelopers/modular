#include "wire.hpp"

extern "C" {

// The returned UTF-8 string remains valid until the next call to this function.
const char* tinycalc_catalog() {
    static const auto result = tinycalc::operation_list().dump();
    return result.c_str();
}

const char* tinycalc_calculate(const char* input) {
    static std::string result;
    try {
        const auto request = tinycalc::Json::parse(input, nullptr, false);
        result = tinycalc::calculate(request).body.dump();
    } catch (const std::exception&) {
        result = R"({"error":"Could not run the operation."})";
    }
    return result.c_str();
}

}
