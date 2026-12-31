#pragma once

#include <functional>
#include <stdexcept>
#include <string>
#include <string_view>
#include <variant>
#include <vector>

namespace tinycalc {

using Vector = std::vector<double>;
using Value = std::variant<double, Vector>;
using Arguments = std::vector<Value>;

enum class Kind { number, vector };

struct Input {
    std::string name;
    Kind kind;
};

struct Operation {
    std::string id;
    std::string label;
    std::string description;
    std::vector<Input> inputs;
    Kind output;
    Arguments example;
    std::function<Value(const Arguments&)> run;
};

struct Error {
    enum class Kind { input, operation };
    Kind kind;
    std::string message;
};

using Outcome = std::variant<Value, Error>;

std::string_view kind_name(Kind kind);
Outcome evaluate(const Operation& operation, const Arguments& args);
std::vector<Operation> validate_catalog(std::vector<Operation> operations);
const std::vector<Operation>& catalog();
const Operation* find_operation(std::string_view id);

} // namespace tinycalc
