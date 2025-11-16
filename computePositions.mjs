/* ============================================================
   computePositions.mjs
   모든 계산을 통합하는 중앙 모듈
   (ASC / MC / Planets / House Sign Assignment)
============================================================ */

import { julianDay, norm360 } from "./astronomy_core.mjs";
import { calcASC, calcMC } from "./ascmc.mjs";
import { planetPositions } from "./planetPositions.mjs";

/* ------------------------------------------------------------
   1) 황도 12사인 경계 (0~360 기준 고정)
------------------------------------------------------------ */
const signs = [
    "Aries", "Taurus", "Gemini", "Cancer",
    "Leo", "Virgo", "Libra", "Scorpio",
    "Sagittarius", "Capricorn", "Aquarius", "Pisces"
];

/* ------------------------------------------------------------
   2) 특정 경도가 어떤 사인인지
------------------------------------------------------------ */
function getSign(longitude){
    return Math.floor(norm360(longitude) / 30);
}

/* ------------------------------------------------------------
   3) ASC 기준 12 하우스 시작점 사인 계산
      예: ASC = 92° → 92° = Cancer 2°
      → 1H = Cancer, 2H = Leo, 3H = Virgo ...
------------------------------------------------------------ */
function computeHouseSigns(asc_deg){
    const ascSignIndex = getSign(asc_deg);
    let result = [];

    for(let i=0;i<12;i++){
        result.push(signs[(ascSignIndex + i) % 12]);
    }
    return result;
}

/* ------------------------------------------------------------
   4) 행성이 어느 하우스에 들어가는지
   - 모든 하우스는 30° 균등 (홀사인)
   - asc_deg 기준으로 하우스 시작점 정렬
------------------------------------------------------------ */
function planetToHouse(planetLon, asc_deg){
    const rel = norm360(planetLon - asc_deg);
    return Math.floor(rel / 30) + 1;   // 1~12
}

/* ------------------------------------------------------------
   5) 메인 계산 함수 (JD만 있으면 전체 계산 완료)
------------------------------------------------------------ */
export function computePositions(year, month, day, hour, minute, lat, lon){
    // 1) JD 계산
    const jd = julianDay(year, month, day, hour + minute/60);

    // 2) ASC / MC
    const asc = calcASC(jd, lat, lon);
    const mc  = calcMC(jd, lon);

    // 3) 행성 절대경도
    const planets = planetPositions(jd);

    // 4) 하우스 사인 자동 계산
    const houseSigns = computeHouseSigns(asc);

    // 5) 행성 하우스 배치
    let planetHouses = {};
    for(const key of Object.keys(planets)){
        planetHouses[key] = planetToHouse(planets[key], asc);
    }

    // 6) 최종 구조 반환
    return {
        jd,
        asc,
        mc,
        planets,
        houseSigns,
        planetHouses
    };
}
