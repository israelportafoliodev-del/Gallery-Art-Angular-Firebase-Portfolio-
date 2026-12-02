import { Injectable } from '@angular/core';
import {
  browserSessionPersistence,
  getAuth,
  getMultiFactorResolver,
  GoogleAuthProvider,
  multiFactor,
  MultiFactorError,
  MultiFactorResolver,
  setPersistence,
  signInWithPopup,
  signOut,
  TotpMultiFactorGenerator,
  TotpSecret,
  User
} from 'firebase/auth';
import { app } from '../firebase/firebase.config';

type AdminLogin = 'authenticated' | 'enroll' | 'challenge' | 'forbidden';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth = getAuth(app);
  private readonly ready = setPersistence(this.auth, browserSessionPersistence)
    .then(() => this.auth.authStateReady());
  private resolver?: MultiFactorResolver;
  private secret?: TotpSecret;

  async login(): Promise<AdminLogin> {
    await this.ready;
    this.clearPending();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const { user } = await signInWithPopup(this.auth, provider);
      if (!(await this.hasAdminRole(user))) {
        await this.logout();
        return 'forbidden';
      }
      if (await this.isAdmin()) return 'authenticated';

      if (multiFactor(user).enrolledFactors.length) {
        await this.logout();
        throw new Error('La cuenta requiere iniciar sesión de nuevo con TOTP.');
      }
      return 'enroll';
    } catch (error) {
      if ((error as { code?: string }).code !== 'auth/multi-factor-auth-required') throw error;
      this.resolver = getMultiFactorResolver(this.auth, error as MultiFactorError);
      if (!this.resolver.hints.some(hint => hint.factorId === TotpMultiFactorGenerator.FACTOR_ID)) {
        this.clearPending();
        throw new Error('La cuenta no tiene un factor TOTP compatible.');
      }
      return 'challenge';
    }
  }

  async beginEnrollment(): Promise<string> {
    const user = this.auth.currentUser;
    if (!user || !(await this.hasAdminRole(user))) throw new Error('Acceso no autorizado.');
    this.secret = await TotpMultiFactorGenerator.generateSecret(await multiFactor(user).getSession());
    return this.secret.secretKey;
  }

  async enroll(code: string): Promise<void> {
    const user = this.auth.currentUser;
    if (!user || !this.secret || !(await this.hasAdminRole(user))) throw new Error('Inscripción no disponible.');
    const assertion = TotpMultiFactorGenerator.assertionForEnrollment(this.secret, code);
    await multiFactor(user).enroll(assertion, 'Gallery Art · Administración');
    await this.logout();
  }

  async completeChallenge(code: string): Promise<boolean> {
    const resolver = this.resolver;
    const hint = resolver?.hints.find(factor => factor.factorId === TotpMultiFactorGenerator.FACTOR_ID);
    if (!resolver || !hint) throw new Error('El reto de segundo factor expiró.');
    await resolver.resolveSignIn(TotpMultiFactorGenerator.assertionForSignIn(hint.uid, code));
    this.clearPending();
    if (await this.isAdmin()) return true;
    await this.logout();
    return false;
  }

  async isAdmin(): Promise<boolean> {
    await this.ready;
    const user = this.auth.currentUser;
    if (!user || !(await this.hasAdminRole(user))) return false;
    const token = await user.getIdTokenResult();
    return token.signInProvider === 'google.com' &&
      token.signInSecondFactor === TotpMultiFactorGenerator.FACTOR_ID;
  }

  async logout(): Promise<void> {
    this.clearPending();
    await signOut(this.auth);
  }

  private async hasAdminRole(user: User): Promise<boolean> {
    return user.emailVerified && user.email?.toLowerCase() === 'israel.portafolio.dev@gmail.com' &&
      (await user.getIdTokenResult()).claims['admin'] === true;
  }

  private clearPending(): void {
    this.resolver = undefined;
    this.secret = undefined;
  }
}
