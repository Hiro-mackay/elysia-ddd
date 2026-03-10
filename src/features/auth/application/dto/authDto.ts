export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthOutput {
  accessToken: string;
  userId: string;
}
