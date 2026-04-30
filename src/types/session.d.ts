import 'express-session';

declare module 'express-session' {
  interface SessionData {
    user: {
      user_id: string;
      company_id: string;
      role: string;
      email: string;
    };
  }
}
