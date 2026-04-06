declare module 'he' {
  interface HeModule {
    decode(value: string): string
  }

  const he: HeModule
  export default he
}
