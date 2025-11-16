/* ============================================================
   astronomy_core.mjs
   기본 천문 상수 / 각도 처리 / 시간 변환 / JD / GMST / LST
============================================================ */

/* ----- 각도 변환 상수 ----- */
export const DEG2RAD = Math.PI / 180;
export const RAD2DEG = 180 / Math.PI;

/* ----- 0~360 정규화 ----- */
export function norm360(deg){
    return ((deg % 360) + 360) % 360;
}

/* ============================================================
   1) Julian Day (UTC 기준)
============================================================ */
export function julianDay(year, month, day, hour=0){
    if(month <= 2){
        year -= 1;
        month += 12;
    }
    const A = Math.floor(year/100);
    const B = 2 - A + Math.floor(A/4);

    const JD = Math.floor(365.25*(year+4716))
             + Math.floor(30.6001*(month+1))
             + day + B - 1524.5
             + hour/24;

    return JD;
}

/* ============================================================
   2) GMST (Greenwich Mean Sidereal Time)
   - 입력: Julian Day
   - 출력: 각도 단위 (0~360°)
============================================================ */
export function gmst(jd){
    const T = (jd - 2451545.0) / 36525.0;

    let gmst =
        280.46061837 +
        360.98564736629 * (jd - 2451545.0) +
        0.000387933 * T*T -
        (T*T*T) / 38710000;

    return norm360(gmst);
}

/* ============================================================
   3) LST (Local Sidereal Time)
   - longitude_deg: 동경 +, 서경 -
   - 출력: "시간"이 아니라 "각도" (0~360°)
============================================================ */
export function lst(jd, longitude_deg){
    return norm360(gmst(jd) + longitude_deg);
}

/* ============================================================
   4) 날짜 + 시각 → JS Date → JD 변환 헬퍼
============================================================ */
export function dateToJD(date){
    return julianDay(
        date.getUTCFullYear(),
        date.getUTCMonth() + 1,
        date.getUTCDate(),
        date.getUTCHours() + date.getUTCMinutes()/60 + date.getUTCSeconds()/3600
    );
}

/* ============================================================
   5) 공용 XY 변환 (차트용)
   - deg: 0° = 오른쪽, 차트에서는 90° 보정 필요
============================================================ */
export function XY(deg, r){
    const rad = (deg - 90) * DEG2RAD;
    return {
        x: r * Math.cos(rad),
        y: r * Math.sin(rad)
    };
}
