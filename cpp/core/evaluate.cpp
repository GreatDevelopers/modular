#include "operation.hpp"

#include <algorithm>
#include <cmath>
#include <regex>
#include <set>

namespace tinycalc {

std::string_view kind_name(Kind kind) {
    return kind == Kind::number ? "number" : "vector";
}

static bool matches(const Value& value, Kind kind) {
    if (kind == Kind::number) {
        const auto* number = std::get_if<double>(&value);
        return number && std::isfinite(*number);
    }
    const auto* numbers = std::get_if<Vector>(&value);
    return numbers && std::all_of(numbers->begin(), numbers->end(),
        [](double number) { return std::isfinite(number); });
}

Outcome evaluate(const Operation& operation, const Arguments& args) {
    if (args.size() != operation.inputs.size()) {
        return Error{Error::Kind::input, "Expected " +
            std::to_string(operation.inputs.size()) + " arguments."};
    }
    for (std::size_t i = 0; i < args.size(); ++i) {
        const auto& input = operation.inputs[i];
        if (!matches(args[i], input.kind)) {
            const auto expected = input.kind == Kind::number
                ? "a finite number" : "an array of finite numbers";
            return Error{Error::Kind::input, input.name + " must be " + expected + "."};
        }
    }

    try {
        auto result = operation.run(args);
        if (!matches(result, operation.output)) {
            return Error{Error::Kind::operation, "Result is not a finite " +
                std::string(kind_name(operation.output)) + "."};
        }
        return result;
    } catch (const std::domain_error& error) {
        return Error{Error::Kind::operation, error.what()};
    }
}

std::vector<Operation> validate_catalog(std::vector<Operation> operations) {
    const std::regex valid_id("[a-z][a-z0-9-]*");
    std::set<std::string> ids;
    const auto valid_kind = [](Kind kind) { return kind == Kind::number || kind == Kind::vector; };

    for (const auto& operation : operations) {
        if (!std::regex_match(operation.id, valid_id) || operation.id == "help" ||
            !ids.insert(operation.id).second) {
            throw std::logic_error("Invalid, reserved, or duplicate operation ID: " + operation.id);
        }
        if (operation.label.empty() || operation.description.empty() || !operation.run ||
            !valid_kind(operation.output) ||
            std::any_of(operation.inputs.begin(), operation.inputs.end(), [&](const Input& input) {
                return input.name.empty() || !valid_kind(input.kind);
            })) {
            throw std::logic_error("Invalid metadata for " + operation.id + ".");
        }
        const auto outcome = evaluate(operation, operation.example);
        if (const auto* error = std::get_if<Error>(&outcome)) {
            throw std::logic_error("Invalid example for " + operation.id + ": " + error->message);
        }
    }
    return operations;
}

const Operation* find_operation(std::string_view id) {
    const auto& operations = catalog();
    const auto entry = std::find_if(operations.begin(), operations.end(),
        [&](const Operation& operation) { return operation.id == id; });
    return entry == operations.end() ? nullptr : &*entry;
}

} // namespace tinycalc
