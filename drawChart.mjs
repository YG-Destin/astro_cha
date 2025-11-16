/* ============================================================
   drawChart.mjs
   — 차트 렌더링 모듈 (경량 온라인 버전)
   — 모든 계산된 값은 computePositions.mjs 에서 받아서 사용
============================================================ */

import { XY, norm360 } from "./astronomy_core.mjs";

/* ------------------------------------------------------------
   행성 심볼
------------------------------------------------------------ */
const PLANET_SYMBOL = {
    Sun:"☉", Moon:"☾", Mercury:"☿", Venus:"♀", Mars:"♂",
    Jupiter:"♃", Saturn:"♄", Uranus:"♅", Neptune:"♆", Pluto:"♇"
};

/* ------------------------------------------------------------
   입력 구조
   result = {
       asc,
       mc,
       planets:{Sun:xx, ...},
       houseSigns:[ "Cancer", "Leo", ... ],
       planetHouses:{Sun:1, ...}
   }
------------------------------------------------------------ */

/* ------------------------------------------------------------
   메인 렌더 함수
------------------------------------------------------------ */
export function drawChart(svg, result, rotationDeg=0){
    if(!svg || !result) return;

    const { asc, mc, planets, houseSigns } = result;

    /* SVG 초기화 */
    svg.innerHTML = "";
    const size = svg.clientWidth;
    const r = size / 2;

    /* 배경 원 */
    svg.insertAdjacentHTML("beforeend", `
        <circle cx="${r}" cy="${r}" r="${r-5}"
            fill="white" stroke="#999" stroke-width="2"/>
    `);

    /* ============================================================
       1) GRID
    ============================================================ */
    for(let d=0; d<360; d++){
        let len = 0;
        if(d % 30 === 0) len = r*0.12;
        else if(d % 10 === 0) len = r*0.08;
        else if(d % 5 === 0) len = r*0.04;
        else len = r*0.02;

        const cd = (d + rotationDeg + 360) % 360;
        const p1 = XY(cd, r - 8);
        const p2 = XY(cd, r - len);

        svg.insertAdjacentHTML("beforeend", `
            <line x1="${r+p1.x}" y1="${r+p1.y}"
                  x2="${r+p2.x}" y2="${r+p2.y}"
                  stroke="#444" stroke-width="${d%30===0?2:1}"/>
        `);
    }

    /* ============================================================
       2) 하우스 선 + 하우스 사인
       house i absolute = asc + i*30
    ============================================================ */
    for(let h=0; h<12; h++){
        const houseAbs = norm360(asc + h*30);

        /* 렌더용 회전 */
        const cd = ( -(houseAbs - asc) + rotationDeg + 360 ) % 360;

        /* 하우스 선 */
        const p = XY(cd, r - 10);
        svg.insertAdjacentHTML("beforeend", `
            <line x1="${r}" y1="${r}"
                  x2="${r+p.x}" y2="${r+p.y}"
                  stroke="#222" stroke-width="1.2"/>
        `);

        /* 사인 표시 위치 */
        const lb = XY(cd + 15, r*0.55);

        svg.insertAdjacentHTML("beforeend", `
            <text x="${r+lb.x}" y="${r+lb.y}"
                fill="#000" text-anchor="middle" font-size="14">
                ${h+1}H ${houseSigns[h]}
            </text>
        `);
    }

    /* ============================================================
       3) ASC / MC / DSC / IC
    ============================================================ */
    const axes = [
        ["ASC", asc],
        ["MC",  mc],
        ["DSC", norm360(asc + 180)],
        ["IC",  norm360(mc  + 180)]
    ];

    axes.forEach(([label, deg])=>{
        const cd = ( -(deg - asc) + rotationDeg + 360 ) % 360;
        const p  = XY(cd, r - 12);

        svg.insertAdjacentHTML("beforeend", `
            <line x1="${r}" y1="${r}"
                  x2="${r+p.x}" y2="${r+p.y}"
                  stroke="#000" stroke-width="2"/>
        `);

        svg.insertAdjacentHTML("beforeend", `
            <text x="${r+p.x*0.82}" y="${r+p.y*0.82}"
                  fill="#000" font-size="13"
                  text-anchor="middle">${label}</text>
        `);
    });

    /* ============================================================
       4) 행성 표시 (심볼 + 도수)
    ============================================================ */
    for(const key of Object.keys(planets)){
        const abs = planets[key];

        /* 화면 회전 변환 */
        const cd = ( -(abs - asc) + rotationDeg + 360 ) % 360;

        /* 반지름 */
        const p = XY(cd, r * 0.72);

        /* 도수 */
        const deg = ((abs % 30) + 30) % 30;

        /* 행성 심볼 */
        svg.insertAdjacentHTML("beforeend", `
            <text x="${r+p.x}" y="${r+p.y}"
                fill="#000" text-anchor="middle"
                font-size="22">
                ${PLANET_SYMBOL[key]}
            </text>
        `);

        /* 도수 */
        svg.insertAdjacentHTML("beforeend", `
            <text x="${r+p.x}" y="${r+p.y + 14}"
                fill="#000" text-anchor="middle"
                font-size="12">
                ${deg.toFixed(1)}°
            </text>
        `);
    }
}
