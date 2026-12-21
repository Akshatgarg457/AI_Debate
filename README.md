# AI Debate Partner

A web application for practicing structured debates with an AI opponent or another person. Users can create an account, choose a topic and stance, exchange arguments, and review saved debate history. AI replies are generated with the Google Gemini API; live human debates use WebSockets.

## Features

- **AI debate practice** — send an argument on a topic and receive a concise counterargument from the opposite side.
- **Live human debates** — create a room for up to two participants and exchange messages in real time.
- **Debate history** — persist AI and human debate sessions in MongoDB and view past sessions.
- **Session based pages** — login-gated dashboard, topic, debate, history, and room screens.
- **Responsive browser UI** — server-rendered Thymeleaf pages with CSS and JavaScript assets.

## Technology

| Area | Technology |
| --- | --- |
| Language | Java 17 |
| Application framework | Spring Boot 3.5.12 |
| Web UI | Spring MVC, Thymeleaf, HTML, CSS, JavaScript |
| Persistence | MongoDB, Spring Data MongoDB |
| Live communication | Spring WebSocket (plus SockJS endpoint) |
| AI responses | Google Gemini Generative Language API |
| Build | Maven Wrapper |
| Container | Docker (Temurin 17 JDK) |

## Architecture

```text
Browser
  ├── Thymeleaf pages and static assets
  ├── MVC controllers ── account pages, login, navigation
  ├── REST controllers ── AI replies, debate records, history, rooms
  └── WebSocket (/ws-debate) ── live room events
                 │
                 ├── GeminiService ── Gemini API
                 ├── RoomService ── in-memory active room state
                 └── Spring Data MongoDB ── users and debate records
```

The main source code is under `src/main/java/com/project/debatepartner`. HTML templates and frontend assets are under `src/main/resources/templates` and `src/main/resources/static`.

## Requirements

- Java 17 or newer
- MongoDB running locally or a MongoDB connection URI
- A Google Gemini API key for AI responses
- Git (to clone the repository)

## Configuration

The application reads these environment variables:

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `PORT` | No | `8080` | HTTP server port |
| `MONGODB_URI` | No | `mongodb://localhost:27017/debate` | MongoDB connection URI |
| `GEMINI_API_KEY` | For AI replies | Empty | Gemini API key |

Keep API keys out of source control. The repository ignores `.env`; use your shell, IDE run configuration, or deployment platform to provide secrets. Do not commit real credentials.

## Run locally

### Windows PowerShell

Start MongoDB, then set the configuration for the current PowerShell session:

```powershell
$env:MONGODB_URI = 'mongodb://localhost:27017/debate'
$env:GEMINI_API_KEY = 'your-gemini-api-key'
.\mvnw.cmd spring-boot:run
```

### macOS / Linux

```bash
export MONGODB_URI='mongodb://localhost:27017/debate'
export GEMINI_API_KEY='your-gemini-api-key'
./mvnw spring-boot:run
```

Open [http://localhost:8080](http://localhost:8080). The app routes to the login page; create an account from the sign-up page to use the authenticated screens.

### Build a JAR

```bash
# Windows
.\mvnw.cmd clean package

# macOS / Linux
./mvnw clean package
```

Run the packaged app with the same environment variables:

```bash
java -jar target/debatepartner-0.0.1-SNAPSHOT.jar
```

### Docker

The repository includes a Dockerfile. Build and run it from the project root, passing the required runtime configuration:

```bash
docker build -t ai-debate-partner .
docker run --rm -p 8080:8080 \
  -e MONGODB_URI='mongodb://host.docker.internal:27017/debate' \
  -e GEMINI_API_KEY='your-gemini-api-key' \
  ai-debate-partner
```

For Linux containers, replace the MongoDB host with a hostname reachable from the container, such as a service name on the same Docker network.

## Main routes

The UI routes are served by Spring MVC. The principal JSON and AI endpoints are:

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/debate/reply` | Generate an AI counterargument. Form parameters: `topic`, `message`. |
| `POST` | `/debate` | Generate an AI response from a JSON body containing `topic`, `argument`, and optional `stance` (`FOR` by default). |
| `POST` | `/ai-debate/start` | Create an AI debate record (`username`, `topic`, optional `stance`). |
| `POST` | `/ai-debate/{debateId}/user-message` | Save a user message (`username`, `message`). |
| `POST` | `/ai-debate/{debateId}/ai-message` | Save an AI message (`username`, `message`). |
| `POST` | `/ai-debate/{debateId}/end` | Complete an AI debate with a winner and result. |
| `GET` | `/api/history/ai?username={username}` | List AI debates for a user. |
| `GET` | `/api/history/human?username={username}` | List human debates for a participant. |
| `GET` | `/api/history/ai/{debateId}?username={username}` | Read an AI debate record. |
| `GET` | `/api/history/human/{debateId}?username={username}` | Read a human debate record. |
| `POST` | `/api/rooms/create` | Create a room. JSON body accepts `topic` and `username`. |
| `GET` | `/api/rooms/{roomId}` | Read room status and participants. |

The account and page routes include `/signup`, `/login`, `/logout`, `/dashboard`, `/topic`, `/debate`, `/ai-history`, `/create-room`, `/human-debate`, and `/human-history`.

## Live debate WebSocket

Connect to `ws://localhost:8080/ws-debate` (or the SockJS endpoint `/ws-debate-sockjs`). Send JSON text messages with a `type`, `roomId`, and `username`:

```json
{"type":"JOIN","roomId":"room-id","username":"alex","stance":"FOR"}
```

```json
{"type":"CHAT","roomId":"room-id","username":"alex","message":"My opening argument is..."}
```

```json
{"type":"END_DEBATE","roomId":"room-id","username":"alex","winner":"alex","reason":"Debate concluded"}
```

The server broadcasts room events such as `JOINED`, `CHAT`, `ENDED`, and `ERROR` to connected participants. Room membership is limited to two players.

## Data model

Spring Data MongoDB stores user accounts, AI debates, and human debates. AI and human debate records retain topic, messages, status, timestamps, and completion details. Live room membership is maintained in application memory, while human debate messages and completion details are persisted in MongoDB.

## Security and deployment notes

This repository is a learning project and should be hardened before public deployment. The current account controller compares and saves passwords as plain text, and some API operations accept a username supplied by the client. The WebSocket and room controller allow all origins. Add password hashing, server-side authorization for every record operation, input validation, and an explicit origin policy before exposing the app to untrusted users. Use HTTPS and store API keys in a managed secret store in production.

## Project structure

```text
src/main/java/com/project/debatepartner/
├── config/       # WebSocket setup, message handler, HTTP configuration
├── controller/   # Page, account, debate, history, and room endpoints
├── dto/          # Gemini request and response DTOs
├── model/        # User, debate, message, and room models
├── repository/   # MongoDB repositories
└── service/      # Gemini integration and room state

src/main/resources/
├── templates/    # Thymeleaf pages
├── static/       # CSS and browser JavaScript
└── application.properties
```

## License

No license file is currently present in this repository. Contact the repository owner before redistributing the project.
