declare module 'bcryptjs' {
  export function hash(data: string | Buffer, saltOrRounds: string | number, progressCallback?: (progress: number) => void): Promise<string>
  export function compare(data: string | Buffer, encrypted: string): Promise<boolean>
  export function genSalt(rounds?: number, minor?: number): Promise<string>
  export function hashSync(data: string | Buffer, saltOrRounds: string | number): string
  export function compareSync(data: string | Buffer, encrypted: string): boolean
  export function genSaltSync(rounds?: number, minor?: number): string
}

declare module 'cors' {
  import { RequestHandler } from 'express'
  export interface CorsOptions {
    origin?: string | string[] | boolean | ((origin: string, callback: (err: Error | null, allow?: boolean) => void) => void)
    credentials?: boolean
    methods?: string | string[]
    allowedHeaders?: string | string[]
    exposedHeaders?: string | string[]
    maxAge?: number
    preflightContinue?: boolean
  }
  export default function cors(options?: CorsOptions): RequestHandler
}

declare module 'jsonwebtoken' {
  export function sign(payload: any, secretOrPrivateKey: string, options?: any): string
  export function verify(token: string, secretOrPublicKey: string, options?: any): any
  export function decode(token: string): any
}

declare module '@prisma/client' {
  export * from '@prisma/client'
}
