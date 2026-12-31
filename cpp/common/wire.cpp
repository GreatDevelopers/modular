#include "wire.hpp"

#include <limits>

namespace tinycalc {

double parse_number(const std::string& text) {
    try {
        std::size_t end = 0;
        const auto number = std::stod(text, &end);
        if (text.find_first_not_of(" \t\r\n\f\v", end) == std::string::npos) return number;
    } catch (const std::invalid_argument&) {
    } catch (const std::out_of_range&) {
    }
    return std::numeric_limits<double>::quiet_NaN();
}

Value parse_value(const Json& value) {
    if (value.is_number()) return value.get<double>();
    if (value.is_array()) {
        Vector numbers;
        numbers.reserve(value.size());
        for (const auto& entry : value) {
            if (!entry.is_number()) return std::numeric_limits<double>::quiet_NaN();
            numbers.push_back(entry.get<double>());
        }
        return numbers;
    }
    return std::numeric_limits<double>::quiet_NaN();
}

Json encode_value(const Value& value) {
    return std::visit([](const auto& part) -> Json { return part; }, value);
}

Json operation_info(const Operation& operation) {
    auto inputs = Json::array();
    for (const auto& input : operation.inputs) {
        inputs.push_back({{"name", input.name}, {"kind", kind_name(input.kind)}});
    }
    auto example = Json::array();
    for (const auto& value : operation.example) example.push_back(encode_value(value));
    return {{"id", operation.id}, {"label", operation.label}, {"description", operation.description},
            {"inputs", inputs}, {"output", kind_name(operation.output)}, {"example", example}};
}

Json operation_list() {
    auto list = Json::array();
    for (const auto& operation : catalog()) list.push_back(operation_info(operation));
    return list;
}

Reply calculate(const Json& request) {
    const auto name = request.is_object() ? request.find("op") : request.end();
    const auto* operation = name != request.end() && name->is_string()
        ? find_operation(name->get_ref<const std::string&>()) : nullptr;
    if (!operation) return {400, {{"error", "Unknown operation."}, {"operations", operation_list()}}};

    // Accept the original a/b format as well as the general argument array.
    const auto supplied = request.contains("args")
        ? request["args"] : Json::array({request.value("a", Json{}), request.value("b", Json{})});
    if (!supplied.is_array()) {
        return {400, {{"error", "Arguments must be an array."}, {"help", operation_info(*operation)}}};
    }

    Arguments args;
    args.reserve(supplied.size());
    for (const auto& value : supplied) args.push_back(parse_value(value));
    const auto outcome = evaluate(*operation, args);
    if (const auto* error = std::get_if<Error>(&outcome)) {
        return {error->kind == Error::Kind::input ? 400 : 422,
            {{"error", error->message}, {"help", operation_info(*operation)}}};
    }
    return {200, {{"result", encode_value(std::get<Value>(outcome))}}};
}

} // namespace tinycalc
