export const TELEGRAM = 'https://t.me/nuboao'

/** Telegram чатын дайын хабарламамен ашады: клиентке не жазарын ойлаудың қажеті жоқ. */
export const tgLink = (text: string) => `${TELEGRAM}?text=${encodeURIComponent(text)}`
