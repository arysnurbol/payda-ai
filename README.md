# Payda: Kaspi, WB, Ozon сатушыларына арналған AI-дашборд (MVP)

Лендинг (`/`) және демо-платформа (`/app`). Деректер әзірге `src/lib/data.ts` ішінде генерацияланады.

## Іске қосу

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
```

Vercel: репоны импорттаңыз (Vite пресеті). SPA маршруттары `vercel.json` арқылы жұмыс істейді.

## Құрылымы

- `src/lib/data.ts`: тауарлар, маркетплейс комиссиялары, 60 күндік демо-тапсырыстар
- `src/lib/metrics.ts`: таза пайда, unit-экономика, қойма болжамы, AI-ескерту ережелері
- `src/pages/`: Landing, Dashboard (бизнес пульсі), Products, Stock, Orders, Assistant, Settings

## Келесі қадамдар

1. Нақты API: Kaspi Магазин API, WB API, Ozon Seller API (backend керек: токенді браузерде сақтамау)
2. AI-көмекшіге LLM қосу (қазір ережелер бойынша жауап береді)
3. Telegram-бот: таңғы есеп
4. Лендингке алдын ала тіркелу формасы (лидтер жинау)
