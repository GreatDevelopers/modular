#pragma once

#include "operation.hpp"
#include <nlohmann/json.hpp>

namespace tinycalc {

using Json = nlohmann::json;

struct Reply {
    int status;
    Json body;
};

double parse_number(const std::string& text);
Value parse_value(const Json& value);
Json encode_value(const Value& value);
Json operation_info(const Operation& operation);
Json operation_list();
Reply calculate(const Json& request);

} // namespace tinycalc
