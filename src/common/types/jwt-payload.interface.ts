/**
 * Shape of the JWT payload signed in AuthService.signIn.
 * Must stay in sync with the object passed to JwtService.signAsync().
 */
export interface JwtPayload {
  sub: number;
  email: string;
}
