/* ============================================================
   ascmc.mjs
   ASC / MC 계산 모듈
============================================================ */

import { DEG2RAD, RAD2DEG, norm360, lst } from "./astronomy_core.mjs";

/* 황도경사 (J2000 기준) */
export const OBLIQUITY = 23.43929111 * DEG2RAD;

/* ============================================================
   MC 계산
   tan(MC) = cos(ε) * tan(LST)
============================================================ */
export function calcMC(jd, longitude_deg){
    const LST_deg = lst(jd, longitude_deg);
    const LST = LST_deg * DEG2RAD;

    const mc = Math.atan2(
        Math.sin(LST) * Math.cos(OBLIQUITY),
        Math.cos(LST)
    );

    return norm360(mc * RAD2DEG);
}

/* ============================================================
   ASC 계산
   공식 근거:
   Asc = atan2(
      sin(LST),
      cos(LST)*(-sin ε) - tan(lat)*cos ε
   ) + 180° (정규화)
============================================================ */
export function calcASC(jd, latitude_deg, longitude_deg){
    const LST_deg = lst(jd, longitude_deg);
    const LST = LST_deg * DEG2RAD;

    const φ = latitude_deg * DEG2RAD;

    const num = Math.sin(LST);
    const den = Math.cos(LST) * (-Math.sin(OBLIQUITY)) - Math.tan(φ) * Math.cos(OBLIQUITY);

    let asc = Math.atan2(num, den) * RAD2DEG;
    asc = (asc + 180) % 360;

    return norm360(asc);
}
