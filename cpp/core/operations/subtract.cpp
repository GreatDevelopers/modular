#include "operation.hpp"

namespace tinycalc {

Operation make_subtract() {
    return {
        "subtract", "Subtract", "Subtracts the second number from the first.",
        {{"a", Kind::number}, {"b", Kind::number}}, Kind::number, {10.0, 2.5},
        [](const Arguments& args) -> Value {
        return std::get<double>(args[0]) - std::get<double>(args[1]);
        },
    };
}

} // namespace tinycalc
