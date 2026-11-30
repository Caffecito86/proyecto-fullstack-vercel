declare global {
  namespace Express {
    interface Request {
      user?: { id: string; rol: 'admin' | 'cliente' };
    }
  }
}
export {};
