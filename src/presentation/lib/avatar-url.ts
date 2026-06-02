export const AVATAR_URL_ERROR_MESSAGE = 'Use uma URL direta do Imgur começando com https://i.imgur.com/ e terminando em .jpg, .jpeg, .png, .webp ou .gif.';

export const isAllowedAvatarUrl = (value: string) => {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return true;
  }

  try {
    const url = new URL(trimmedValue);
    return url.protocol === 'https:'
      && url.hostname === 'i.imgur.com'
      && /\.(?:jpe?g|png|webp|gif)$/i.test(url.pathname);
  } catch {
    return false;
  }
};
