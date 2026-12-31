#include "operation.hpp"

#include <iostream>
#include <limits>

using namespace tinycalc;

static Outcome run(const std::string& id, const Arguments& args) {
    const auto* operation = find_operation(id);
    if (!operation) throw std::runtime_error("Operation not found: " + id);
    return evaluate(*operation, args);
}

static void expect_value(const std::string& id, const Arguments& args, double expected) {
    if (std::get<double>(std::get<Value>(run(id, args))) != expected) {
        throw std::runtime_error("Wrong result: " + id);
    }
}

static void expect_error(const std::string& id, const Arguments& args, Error::Kind expected) {
    if (std::get<Error>(run(id, args)).kind != expected) {
        throw std::runtime_error("Wrong error: " + id);
    }
}

int main() {
    try {
        expect_value("add", {7.0, 2.0}, 9);
        expect_value("subtract", {10.0, 2.5}, 7.5);
        expect_value("divide", {10.0, 2.5}, 4);
        expect_value("dot", {Vector{1, 2}, Vector{3, 4}}, 11);
        expect_error("divide", {2.0, 0.0}, Error::Kind::operation);
        expect_error("dot", {Vector{1}, Vector{2, 3}}, Error::Kind::operation);
        expect_error("add", {std::numeric_limits<double>::infinity(), 2.0}, Error::Kind::input);
        try {
            const auto& operation = catalog().front();
            validate_catalog({operation, operation});
        } catch (const std::logic_error&) {
            return 0;
        }
        throw std::runtime_error("Duplicate operation was accepted.");
    } catch (const std::exception& error) {
        std::cerr << error.what() << '\n';
        return 1;
    }
}
