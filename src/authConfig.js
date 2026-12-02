const authConfig = {
  clientId: "social-app-react",
  authorizationEndpoint:
    "http://localhost:8443/realms/social_app/protocol/openid-connect/auth",
  tokenEndpoint:
    "http://localhost:8443/realms/social_app/protocol/openid-connect/token",
  redirectUri: "http://localhost:5173/login",
  scope: "openid profile email",
  autoLogin: false,
  loginMethod: "redirect",
  storage: "session",
  onRefreshTokenExpire: () => {
    console.log("REFRESH TOKEN EXPIRED");

    window.dispatchEvent(new Event("auth:session-expired"));
  },
};

export default authConfig;
