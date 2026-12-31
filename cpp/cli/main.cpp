#include "wire.hpp"

#include <iomanip>
#include <iostream>
#include <limits>

using namespace tinycalc;

static void help(std::ostream& out, const Operation* operation = nullptr) {
    if (!operation) {
        out << "Usage: tinycalc <operation> <arguments...>\nOperations:";
        for (const auto& entry : catalog()) out << ' ' << entry.id;
        out << "\nFor details: tinycalc help <operation>\n";
        return;
    }

    out << operation->label << ": " << operation->description << "\nUsage: tinycalc " << operation->id;
    for (const auto& input : operation->inputs) {
        out << " <" << input.name << ": " << kind_name(input.kind) << '>';
    }
    out << "\nExample: tinycalc " << operation->id;
    for (const auto& value : operation->example) {
        if (const auto* number = std::get_if<double>(&value)) out << ' ' << *number;
        else out << " '" << encode_value(value).dump() << '\'';
    }
    out << '\n';
}

static int run(int argc, char** argv) {
    const std::string_view name = argc > 1 ? argv[1] : "help";
    if (name == "help" || name == "--help" || name == "-h") {
        const auto* operation = argc == 3 ? find_operation(argv[2]) : nullptr;
        if (argc > 3 || (argc == 3 && !operation)) {
            std::cerr << "Expected help or help <known operation>.\n";
            help(std::cerr);
            return 1;
        }
        help(std::cout, operation);
        return 0;
    }

    const auto* operation = find_operation(name);
    if (!operation) {
        std::cerr << "Unknown operation: " << name << '\n';
        help(std::cerr);
        return 1;
    }

    Arguments args;
    for (int i = 2; i < argc; ++i) {
        const auto index = static_cast<std::size_t>(i - 2);
        if (index < operation->inputs.size() && operation->inputs[index].kind == Kind::vector) {
            args.push_back(parse_value(Json::parse(argv[i], nullptr, false)));
        } else {
            args.emplace_back(parse_number(argv[i]));
        }
    }

    const auto outcome = evaluate(*operation, args);
    if (const auto* error = std::get_if<Error>(&outcome)) {
        std::cerr << error->message << '\n';
        help(std::cerr, operation);
        return 1;
    }
    const auto& value = std::get<Value>(outcome);
    if (const auto* number = std::get_if<double>(&value)) {
        std::cout << std::setprecision(std::numeric_limits<double>::max_digits10) << *number << '\n';
    } else {
        std::cout << encode_value(value).dump() << '\n';
    }
    return 0;
}

int main(int argc, char** argv) {
    try {
        return run(argc, argv);
    } catch (const std::exception& error) {
        std::cerr << error.what() << '\n';
        return 1;
    }
}
