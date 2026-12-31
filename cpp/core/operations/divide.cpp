#include "operation.hpp"

namespace tinycalc {

Operation make_divide() {
    return {
        "divide", "Divide", "Divides two numbers. The divisor must not be zero.",
        {{"dividend", Kind::number}, {"divisor", Kind::number}}, Kind::number, {10.0, 2.5},
        [](const Arguments& args) -> Value {
        const auto divisor = std::get<double>(args[1]);
        if (divisor == 0) throw std::domain_error("Cannot divide by zero.");
        return std::get<double>(args[0]) / divisor;
        },
    };
}

} // namespace tinycalc
