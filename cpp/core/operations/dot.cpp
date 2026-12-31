#include "operation.hpp"

namespace tinycalc {

Operation make_dot() {
    return {
        "dot", "Dot product", "Multiplies corresponding entries of equal-length vectors and sums them.",
        {{"first vector", Kind::vector}, {"second vector", Kind::vector}}, Kind::number, {Vector{1, 2}, Vector{3, 4}},
        [](const Arguments& args) -> Value {
        const auto& a = std::get<Vector>(args[0]);
        const auto& b = std::get<Vector>(args[1]);
        if (a.size() != b.size()) throw std::domain_error("Vectors must have the same length.");
        double result = 0;
        for (std::size_t i = 0; i < a.size(); ++i) result += a[i] * b[i];
        return result;
        },
    };
}

} // namespace tinycalc
