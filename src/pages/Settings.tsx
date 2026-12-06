import { useRef, useState } from 'react'
import { CheckCircle2, Download, Upload } from 'lucide-react'
import { Card, CardTitle, MpDot, PageHeader, Segmented } from '../components/ui'
import { MP_INFO, MP_LIST, PRODUCTS, type MP } from '../lib/data'
import { pname } from '../lib/i18n'
import { useStore } from '../lib/store'

const TOKEN_HELP: Record<MP, [string, string]> = {
  kaspi: ['Kaspi кабинеті → Баптаулар → API токені', 'Кабинет Kaspi → Настройки → Токен API'],
  wb: ['WB кабинеті → Профиль → Интеграциялар → API', 'Кабинет WB → Профиль → Интеграции → API'],
  ozon: ['Ozon Seller → Баптаулар → Seller API (Client-Id + API key)', 'Ozon Seller → Настройки → Seller API (Client-Id + API key)'],
}

export default function Settings() {
  const { settings, update, t, lang } = useStore()
  const [drafts, setDrafts] = useState<Record<MP, string>>(settings.tokens)
  const [csvMsg, setCsvMsg] = useState<string | null>(null)
  const file = useRef<HTMLInputElement>(null)

  const connect = (mp: MP) => update({ tokens: { ...settings.tokens, [mp]: drafts[mp].trim() } })
  const disconnect = (mp: MP) => {
    setDrafts((d) => ({ ...d, [mp]: '' }))
    update({ tokens: { ...settings.tokens, [mp]: '' } })
  }

  const downloadTemplate = () => {
    const csv = 'sku;name;cost\n' + PRODUCTS.map((p) => `${p.sku};${pname(p, lang)};${settings.costOverrides[p.id] ?? p.cost}`).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
    a.download = 'payda-sebestoimost.csv'
    a.click()
  }

  const importCsv = async (f: File) => {
    const text = await f.text()
    const overrides = { ...settings.costOverrides }
    let ok = 0
    for (const line of text.split(/\r?\n/).slice(1)) {
      const cols = line.split(/[;,\t]/)
      const p = PRODUCTS.find((x) => x.sku === cols[0]?.trim())
      const cost = Number(cols[cols.length - 1]?.replace(/\s/g, ''))
      if (p && isFinite(cost) && cost >= 0) {
        overrides[p.id] = cost
        ok++
      }
    }
    update({ costOverrides: overrides })
    setCsvMsg(t(`${ok} тауардың өзіндік құны жаңартылды`, `Себестоимость обновлена для ${ok} товаров`))
  }

  return (
    <>
      <PageHeader
        title={t('Баптаулар', 'Настройки')}
        subtitle={t('3 қадам: API кілттері → салық режимі → өзіндік құн', '3 шага: API-ключи → налоговый режим → себестоимость')}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <CardTitle>{t('1. Маркетплейстерді қосу', '1. Подключите маркетплейсы')}</CardTitle>
          <div className="grid gap-3 md:grid-cols-3">
            {MP_LIST.map((mp) => {
              const on = !!settings.tokens[mp]
              return (
                <div key={mp} className="rounded-xl border border-slate-200 p-4">
                  <div className="mb-1 flex items-center gap-2 font-semibold">
                    <MpDot mp={mp} />
                    {MP_INFO[mp].name}
                    {on && (
                      <span className="ml-auto flex items-center gap-1 text-xs font-medium text-emerald-600">
                        <CheckCircle2 className="h-4 w-4" /> {t('байланыс бар', 'подключено')}
                      </span>
                    )}
                  </div>
                  <div className="mb-3 text-xs text-slate-500">{t(...TOKEN_HELP[mp])}</div>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={drafts[mp]}
                      onChange={(e) => setDrafts((d) => ({ ...d, [mp]: e.target.value }))}
                      placeholder={t('API токені', 'API-токен')}
                      disabled={on}
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-400 disabled:bg-slate-50"
                    />
                    {on ? (
                      <button onClick={() => disconnect(mp)} className="rounded-lg px-3 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50">
                        {t('Ажырату', 'Отключить')}
                      </button>
                    ) : (
                      <button
                        onClick={() => connect(mp)}
                        disabled={!drafts[mp].trim()}
                        className="rounded-lg bg-emerald-600 px-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
                      >
                        {t('Қосу', 'Подключить')}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          <p className="mt-3 text-xs text-slate-400">
            {t(
              'MVP-де токен тек браузерде сақталады және деректер әзірге демо. Нақты синхрондау келесі кезеңде қосылады.',
              'В MVP токен хранится только в браузере, данные пока демо. Реальная синхронизация появится на следующем этапе.',
            )}
          </p>
        </Card>

        <Card>
          <CardTitle>{t('2. Салық режимі', '2. Налоговый режим')}</CardTitle>
          <p className="mb-3 text-sm text-slate-500">
            {t(
              'Салық қоры түсімнен (айналымнан) есептеледі: Kaspi шотына комиссия шегерілген сома түссе де.',
              'Налог считается от выручки (оборота), даже если на счёт Kaspi приходит сумма за вычетом комиссии.',
            )}
          </p>
          <Segmented
            value={String(settings.taxRate)}
            onChange={(v) => update({ taxRate: Number(v) })}
            options={[
              { value: '0.02', label: '2%' },
              { value: '0.03', label: '3%' },
              { value: '0.04', label: t('Оңайлатылған 4%', 'Упрощёнка 4%') },
              { value: '0.06', label: '6%' },
            ]}
          />
          <p className="mt-3 text-xs text-slate-400">
            {t('Мөлшерлеме өңірге қарай өзгеруі мүмкін: бухгалтеріңізбен тексеріңіз.', 'Ставка может зависеть от региона: уточните у бухгалтера.')}
          </p>
        </Card>

        <Card>
          <CardTitle>{t('3. Өзіндік құн (себестоимость)', '3. Себестоимость')}</CardTitle>
          <p className="mb-3 text-sm text-slate-500">
            {t(
              'Барлық тауардың сатып алу бағасын Excel/CSV арқылы бір рет жүктеңіз. Бағандар: sku; name; cost.',
              'Загрузите закупочные цены всех товаров один раз через Excel/CSV. Колонки: sku; name; cost.',
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            <button onClick={downloadTemplate} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">
              <Download className="h-4 w-4" /> {t('Үлгіні жүктеп алу', 'Скачать шаблон')}
            </button>
            <button onClick={() => file.current?.click()} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
              <Upload className="h-4 w-4" /> {t('CSV жүктеу', 'Загрузить CSV')}
            </button>
            <input ref={file} type="file" accept=".csv,.txt" hidden onChange={(e) => e.target.files?.[0] && importCsv(e.target.files[0])} />
          </div>
          {csvMsg && <p className="mt-3 text-sm text-emerald-700">{csvMsg}</p>}
          <button onClick={() => update({ costOverrides: {} })} className="mt-4 text-xs text-slate-400 underline hover:text-slate-600">
            {t('Демо өзіндік құнын қалпына келтіру', 'Сбросить демо-себестоимость')}
          </button>
        </Card>
      </div>
    </>
  )
}
