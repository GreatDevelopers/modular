#include "operation.hpp"

namespace tinycalc {

Operation make_add() {
    return {
        "add", "Add", "Adds two numbers.",
        {{"a", Kind::number}, {"b", Kind::number}}, Kind::number, {7.0, 2.0},
        [](const Arguments& args) -> Value {
        return std::get<double>(args[0]) + std::get<double>(args[1]);
        },
    };
}

} // namespace tinycalc
