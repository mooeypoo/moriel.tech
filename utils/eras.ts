export const ERAS = ['1989', '1992', '1997', '2000', '2012', '2018', 'today', 'future'] as const
export type Era = typeof ERAS[number]
export type RetroEra = Exclude<Era, 'today'>

export const isEra = (value: unknown): value is Era => ERAS.includes(value as Era)

export const eraLabel = (era: Era) => ({ today: 'Today', future: 'The future' } as Record<string, string>)[era] ?? era

/**
 * Runs in <head>, before anything is painted. The HTML we ship is always today's page, so when the
 * visitor asked for another era we hide it until that era is ready. The timeout is a safety net:
 * if the scripts never load, today's page appears instead of a blank one.
 */
export const ERA_BOOT_SCRIPT = `try{var e=new URLSearchParams(location.search).get('era')||localStorage.getItem('era');`
  + `if(${JSON.stringify(ERAS.filter(e => e !== 'today'))}.includes(e)){var d=document.documentElement;d.dataset.booting=e;`
  + `setTimeout(function(){delete d.dataset.booting},4000)}}catch(_){}`
