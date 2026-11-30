/** Link to the edit page for a listing. */
export const editHref = (addressKey: string) => `/edit?${new URLSearchParams({ home: addressKey })}`;
