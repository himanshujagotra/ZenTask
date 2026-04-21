#include <iostream>
#include <winsock2.h>
#include <string>
#include <vector>

#pragma comment(lib, "ws2_32.lib")

using namespace std;

// USER
struct User {
    string username;
    string password;
};

// TASK
struct Task {
    string user;
    string text;
    bool done;
};

vector<User> users;
vector<Task> tasks;

// Extract JSON value
string getValue(string body, string key) {
    int start = body.find(key + "\":\"") + key.length() + 3;
    int end = body.find("\"", start);
    return body.substr(start, end - start);
}

int main() {
    WSADATA wsa;
    SOCKET server_fd, client_socket;
    struct sockaddr_in address;
    int addrlen = sizeof(address);

    WSAStartup(MAKEWORD(2, 2), &wsa);

    server_fd = socket(AF_INET, SOCK_STREAM, 0);

    address.sin_family = AF_INET;
    address.sin_addr.s_addr = INADDR_ANY;
    address.sin_port = htons(18080);

    bind(server_fd, (struct sockaddr*)&address, sizeof(address));
    listen(server_fd, 3);

    cout << "Server running on port 18080...\n";

    while (true) {
        client_socket = accept(server_fd, (struct sockaddr*)&address, &addrlen);

        char buffer[5000] = {0};
        recv(client_socket, buffer, 5000, 0);

        string request(buffer);
        string response;

        // 🔥 CORS (OPTIONS)
        if (request.find("OPTIONS") != string::npos) {
            response =
                "HTTP/1.1 200 OK\r\n"
                "Access-Control-Allow-Origin: *\r\n"
                "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n"
                "Access-Control-Allow-Headers: Content-Type\r\n\r\n";
        }

        // 🔹 SIGNUP
        else if (request.find("POST /signup ") != string::npos) {
            string body = request.substr(request.find("\r\n\r\n") + 4);

            string username = getValue(body, "username");
            string password = getValue(body, "password");

            users.push_back({username, password});

            response =
                "HTTP/1.1 200 OK\r\nAccess-Control-Allow-Origin: *\r\n\r\nSignup Success";
        }

        // 🔹 LOGIN
        else if (request.find("POST /login ") != string::npos) {
            string body = request.substr(request.find("\r\n\r\n") + 4);

            string username = getValue(body, "username");
            string password = getValue(body, "password");

            bool found = false;

            for (auto &u : users) {
                if (u.username == username && u.password == password) {
                    found = true;
                }
            }

            if (found) {
                response =
                    "HTTP/1.1 200 OK\r\nAccess-Control-Allow-Origin: *\r\n\r\nLogin Success";
            } else {
                response =
                    "HTTP/1.1 401 Unauthorized\r\nAccess-Control-Allow-Origin: *\r\n\r\nInvalid";
            }
        }

        // 🔹 ADD TASK
        else if (request.find("POST /addTask ") != string::npos) {
            string body = request.substr(request.find("\r\n\r\n") + 4);

            string user = getValue(body, "user");
            string text = getValue(body, "text");

            tasks.push_back({user, text, false});

            response =
                "HTTP/1.1 200 OK\r\nAccess-Control-Allow-Origin: *\r\n\r\nTask Added";
        }

        // 🔹 GET TASKS
        else if (request.find("GET /tasks ") != string::npos) {
            int start = request.find("user=");
            string username = request.substr(start + 5);

            string json = "[";

            for (int i = 0; i < tasks.size(); i++) {
                if (tasks[i].user == username) {
                    json += "{\"text\":\"" + tasks[i].text +
                            "\",\"done\":" + string(tasks[i].done ? "true" : "false") + "},";
                }
            }

            if (json.back() == ',') json.pop_back();
            json += "]";

            response =
                "HTTP/1.1 200 OK\r\n"
                "Access-Control-Allow-Origin: *\r\n"
                "Content-Type: application/json\r\n\r\n" + json;
        }

        // 🔹 TOGGLE TASK
        else if (request.find("POST /toggle ") != string::npos) {
            string body = request.substr(request.find("\r\n\r\n") + 4);

            string text = getValue(body, "text");

            for (auto &t : tasks) {
                if (t.text == text) {
                    t.done = !t.done;
                }
            }

            response =
                "HTTP/1.1 200 OK\r\nAccess-Control-Allow-Origin: *\r\n\r\nUpdated";
        }

        else {
            response =
                "HTTP/1.1 200 OK\r\nAccess-Control-Allow-Origin: *\r\n\r\nHello";
        }

        send(client_socket, response.c_str(), response.length(), 0);
        closesocket(client_socket);
    }

    WSACleanup();
    return 0;
}