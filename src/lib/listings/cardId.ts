/** DOM id for a listing's card, so map pins can link to it. */
export const cardId = (addressKey: string) => `listing-${addressKey.replace(/[^a-z0-9]+/gi, "-")}`;
