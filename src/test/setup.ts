process.env.EXPO_PUBLIC_SUPABASE_URL ??= "https://test.supabase.co";
process.env.EXPO_PUBLIC_SUPABASE_KEY ??= "test-anon-key";

const mockMemoryStorage = new Map<string, string>();

jest.mock("react-native-nitro-google-signin", () => ({
  GoogleOneTapSignIn: {
    configure: () => {},
    signIn: async () => ({ type: "cancelled" }),
    signOut: async () => {},
  },
  isCancelledResponse: () => false,
  isErrorWithCode: () => false,
  isNoSavedCredentialFoundResponse: () => false,
  isSuccessResponse: () => false,
  statusCodes: {},
  toGoogleSignInError: (e: unknown) => e,
}));

jest.mock("react-native-mmkv", () => ({
  createMMKV: () => ({
    getString: (key: string) => mockMemoryStorage.get(key),
    set: (key: string, value: string | number | boolean) => {
      mockMemoryStorage.set(key, String(value));
    },
    remove: (key: string) => mockMemoryStorage.delete(key),
    clearAll: () => mockMemoryStorage.clear(),
  }),
}));

jest.mock("expo-crypto", () => ({
  getRandomValues: <T extends ArrayBufferView>(array: T): T =>
    crypto.getRandomValues(array as Parameters<typeof crypto.getRandomValues>[0]) as T,
}));
