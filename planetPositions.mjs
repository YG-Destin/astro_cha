/* ============================================================
   planetPositions.mjs
   행성 황도경도 (근사 VSOP87 기반 / 경량 버전)
============================================================ */

import { DEG2RAD, RAD2DEG, norm360 } from "./astronomy_core.mjs";

/* ------------------------------------------------------------
   1) 근사 궤도 요소 (J2000 기준)
   - 저정밀도지만 속도 빠르고 실제 차트엔 충분
   - 장점: 브라우저 단독 계산 가능
------------------------------------------------------------ */

function keplerElements(jd){
    const T = (jd - 2451545.0) / 36525.0;

    return {
        Sun: {
            L: 280.46646 + 36000.76983*T + 0.0003032*T*T,
            M: 357.52911 + 35999.05029*T - 0.0001537*T*T,
            e: 0.01671022 - 0.00003804*T
        },
        Mercury: {
            L: 252.25084 + 149472.67411175*T,
            M: 174.7948 + 4.0923344368e5*T,
            e: 0.20563069 + 0.0000200*T
        },
        Venus: {
            L: 181.97973 + 58517.81538729*T,
            M: 50.4161 + 1.6021302244e5*T,
            e: 0.00677323 - 0.0000001*T
        },
        Mars: {
            L: 355.45332 + 19140.29934243*T,
            M: 19.3730 + 6.70266852e4*T,
            e: 0.09341233 + 0.0001190*T
        },
        Jupiter: {
            L: 34.40438 + 3034.74612775*T,
            M: 20.0202 + 5.288265e3*T,
            e: 0.04839266 - 0.0001288*T
        },
        Saturn: {
            L: 49.94432 + 1222.49362201*T,
            M: 317.0207 + 2.192720e3*T,
            e: 0.05415060 - 0.00036762*T
        },
        Uranus: {
            L: 313.23218 + 428.48202785*T,
            M: 141.0498 + 1.019057e3*T,
            e: 0.04716771 - 0.00000031*T
        },
        Neptune: {
            L: 304.88003 + 218.45945325*T,
            M: 256.2250 + 6.218566e2*T,
            e: 0.00858587 + 0.00000015*T
        },
        Pluto: {
            L: 238.932 + 145.207*T,
            M: 14.862 + 585.19*T,
            e: 0.24880766
        }
    };
}

/* ------------------------------------------------------------
   2) 케플러 방정식 E 해 (근사)
------------------------------------------------------------ */
function solveKepler(M_deg, e){
    let M = M_deg * DEG2RAD;
    let E = M + e*Math.sin(M);

    for(let i=0;i<6;i++){
        E = E - (E - e*Math.sin(E) - M) / (1 - e*Math.cos(E));
    }
    return E;
}

/* ------------------------------------------------------------
   3) 태양 황도경도 (지구 중심)
------------------------------------------------------------ */
function sunLongitude(jd, el){
    const E = solveKepler(el.Sun.M, el.Sun.e);
    const v = 2*Math.atan2(
        Math.sqrt(1+el.Sun.e)*Math.sin(E/2),
        Math.sqrt(1-el.Sun.e)*Math.cos(E/2)
    ) * RAD2DEG;

    return norm360(el.Sun.L + v - el.Sun.M);
}

/* ------------------------------------------------------------
   4) 행성 황도경도 (근사)
------------------------------------------------------------ */
function planetLongitude(jd, name, el){
    if(name === "Sun") return sunLongitude(jd, el);

    const L = el[name].L;
    const M = el[name].M;
    const e = el[name].e;

    const E = solveKepler(M, e);
    const v = 2*Math.atan2(
        Math.sqrt(1+e)*Math.sin(E/2),
        Math.sqrt(1-e)*Math.cos(E/2)
    ) * RAD2DEG;

    return norm360(L + v - M);
}

/* ------------------------------------------------------------
   5) Moon (달) — 단순 근사식
------------------------------------------------------------ */
function moonLongitude(jd){
    const T = (jd - 2451545.0)/36525.0;

    let L0 = 218.3164477 + 481267.88123421*T
           - 0.0015786*T*T + T*T*T/538841 - T*T*T*T/65194000;

    const M  = 357.5291092 + 35999.0502909*T;
    const M1 = 134.9633964 + 477198.8675055*T;
    const D  = 297.8501921 + 445267.1114034*T;
    const F  = 93.2720950  + 483202.0175233*T;

    L0 +=
        6.289 * Math.sin(M1*DEG2RAD) +
        1.274 * Math.sin((2*D - M1)*DEG2RAD) +
        0.658 * Math.sin((2*D)*DEG2RAD) +
        0.214 * Math.sin((2*M1)*DEG2RAD);

    return norm360(L0);
}

/* ------------------------------------------------------------
   6) 행성 전체 계산
------------------------------------------------------------ */
export function planetPositions(jd){

    const el = keplerElements(jd);

    return {
        Sun:     planetLongitude(jd, "Sun", el),
        Moon:    moonLongitude(jd),
        Mercury: planetLongitude(jd, "Mercury", el),
        Venus:   planetLongitude(jd, "Venus", el),
        Mars:    planetLongitude(jd, "Mars", el),
        Jupiter: planetLongitude(jd, "Jupiter", el),
        Saturn:  planetLongitude(jd, "Saturn", el),
        Uranus:  planetLongitude(jd, "Uranus", el),
        Neptune: planetLongitude(jd, "Neptune", el),
        Pluto:   planetLongitude(jd, "Pluto", el)
    };
}
