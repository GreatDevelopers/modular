#include "wire.hpp"
#include <httplib.h>

#include <charconv>
#include <cstdlib>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <map>
#include <sstream>

using namespace tinycalc;

namespace {

struct Asset {
    std::string content;
    std::string type;
};

std::map<std::string, Asset> load_assets(const std::filesystem::path& root) {
    std::ifstream file(root / "web-assets.json");
    if (!file) throw std::runtime_error("Could not open the browser release manifest.");
    const auto manifest = Json::parse(file);
    std::map<std::string, Asset> assets;
    for (const auto& route : manifest) {
        std::ifstream asset(root / route.at("file").get<std::string>(), std::ios::binary);
        if (!asset) throw std::runtime_error("A browser release file is missing.");
        std::ostringstream content;
        content << asset.rdbuf();
        assets.emplace(route.at("path").get<std::string>(),
            Asset{content.str(), route.at("contentType").get<std::string>()});
    }
    return assets;
}

void send(httplib::Response& response, Reply reply) {
    response.status = reply.status;
    response.set_header("Cache-Control", "no-store");
    response.set_content(reply.body.dump(), "application/json; charset=utf-8");
}

Json query(const httplib::Request& request) {
    const auto count = [&](const char* key) { return request.get_param_value_count(key); };
    if (count("op") != 1 || count("args") > 1) return nullptr;
    const auto id = request.get_param_value("op");
    if (count("args") == 1) {
        auto args = Json::parse(request.get_param_value("args"), nullptr, false);
        return {{"op", id}, {"args", std::move(args)}};
    }
    const auto number = [&](const char* key) -> Json {
        if (count(key) != 1) return nullptr;
        return parse_number(request.get_param_value(key));
    };
    return {{"op", id}, {"a", number("a")}, {"b", number("b")}};
}

int port_number() {
    const char* setting = std::getenv("PORT");
    if (!setting || !*setting) return 3000;
    const std::string_view text(setting);
    int port = 0;
    const auto [end, error] = std::from_chars(text.data(), text.data() + text.size(), port);
    if (error != std::errc{} || end != text.data() + text.size() || port < 1 || port > 65535) {
        throw std::runtime_error("PORT must be an integer from 1 to 65535.");
    }
    return port;
}

} // namespace

int main(int argc, char** argv) {
    try {
        if (argc != 1 && !(argc == 3 && std::string_view(argv[1]) == "--web")) {
            std::cerr << "Usage: tinycalc_api [--web <browser release directory>]\n";
            return 1;
        }

        const auto assets = argc == 3 ? load_assets(argv[2]) : std::map<std::string, Asset>{};
        const auto operations = operation_list();
        httplib::Server server;
        server.set_payload_max_length(4096);
        server.set_exception_handler([](const auto&, auto& response, auto) {
            send(response, {500, {{"error", "Could not run the operation."}}});
        });

        server.Get("/operations", [&](const auto&, auto& response) { send(response, {200, operations}); });
        server.Get("/calculate", [](const auto& request, auto& response) {
            send(response, calculate(query(request)));
        });
        server.Post("/calculate", [](const auto& request, auto& response) {
            const auto payload = Json::parse(request.body, nullptr, false);
            if (payload.is_discarded()) {
                send(response, {400, {{"error", "Request body must be valid JSON."}}});
                return;
            }
            send(response, calculate(payload));
        });
        server.Get(R"(/.*)", [&](const auto& request, auto& response) {
            const auto asset = assets.find(request.path);
            if (asset == assets.end()) {
                send(response, {404, {{"error", "Route not found."}}});
                return;
            }
            response.set_header("Cache-Control", "no-cache");
            response.set_content(asset->second.content, asset->second.type);
        });
        server.set_error_handler([](const auto& request, auto& response) {
            if (!response.body.empty()) return;
            if (response.status == 404 && request.path == "/calculate") {
                response.set_header("Allow", "GET, POST");
                send(response, {405, {{"error", "Use GET or POST /calculate."}}});
            } else if (response.status == 413) {
                send(response, {413, {{"error", "Request body is too large."}}});
            } else {
                send(response, {response.status, {{"error", "Request failed."}}});
            }
        });

        const auto port = port_number();
        if (!server.bind_to_port("127.0.0.1", port)) {
            std::cerr << "Could not bind to port " << port << ".\n";
            return 1;
        }
        std::cout << "TinyCalc C++ API listening on http://127.0.0.1:" << port << std::endl;
        return server.listen_after_bind() ? 0 : 1;
    } catch (const std::exception& error) {
        std::cerr << error.what() << '\n';
        return 1;
    }
}
