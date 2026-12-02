# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Spring STOMP configuration

The app uses `@stomp/stompjs` to connect to the Spring STOMP endpoint. Set the
endpoint and destination values to match the backend configuration:

```env
VITE_BASE_URL=http://localhost:8888
VITE_STOMP_URL=ws://localhost:8888/ws
VITE_STOMP_APPLICATION_PREFIX=/app
VITE_STOMP_FRIEND_REQUEST_DESTINATION=/user/queue/friendRequestReceived
```

The access token is sent in the STOMP `Authorization: Bearer <token>` connect
header. `friendRequestSent` is published to `/app/friendRequestSent`, and
incoming messages are subscribed from the configured friend-request
destination.
