/* ============================================================
   layers.mjs
   — 경량 온라인 버전: 최소 레이어 엔진
   — 단일 레이어를 기본으로 하되, 구조는 확장 가능하게 유지
============================================================ */

import { computePositions } from "./computePositions.mjs";

/* ------------------------------------------------------------
   내부 저장소
------------------------------------------------------------ */
let layers = [];
let activeIndex = 0;

/* ------------------------------------------------------------
   레이어 생성 기본값
------------------------------------------------------------ */
export async function createDefaultLayer() {
    const today = new Date();
    const dateStr = today.toISOString().slice(0,10);
    const timeStr = today.toTimeString().slice(0,5);

    return await createLayer({
        name: "Layer 1",
        date: dateStr,
        time: timeStr,
        lat: 37.5665,      // 서울 기본값
        lon: 126.9780
    });
}

/* ------------------------------------------------------------
   레이어 생성
------------------------------------------------------------ */
export async function createLayer({ name, date, time, lat, lon }) {

    const dt = new Date(`${date}T${time}:00`);
    const pos = await computePositions(dt, lat, lon);

    const L = {
        name,
        date,
        time,
        lat,
        lon,
        asc: pos.asc,
        mc: pos.mc,
        planets: pos.planets,
        houseSigns: pos.houseSigns,
        planetHouses: pos.planetHouses,
        visible: true
    };

    layers.push(L);
    activeIndex = layers.length - 1;
    return L;
}

/* ------------------------------------------------------------
   모든 레이어 반환
------------------------------------------------------------ */
export function getLayers() {
    return layers;
}

/* ------------------------------------------------------------
   활성 레이어 가져오기
------------------------------------------------------------ */
export function getActiveLayer() {
    return layers[activeIndex] || null;
}

/* ------------------------------------------------------------
   활성 레이어 변경
------------------------------------------------------------ */
export function setActiveLayer(index) {
    if(index >= 0 && index < layers.length) {
        activeIndex = index;
    }
}

/* ------------------------------------------------------------
   레이어 설정 업데이트
------------------------------------------------------------ */
export async function updateLayer(index, { name, date, time, lat, lon }) {
    if(!layers[index]) return;

    const L = layers[index];

    if(name !== undefined) L.name = name;
    if(date !== undefined) L.date = date;
    if(time !== undefined) L.time = time;
    if(lat  !== undefined) L.lat  = lat;
    if(lon  !== undefined) L.lon  = lon;

    const dt = new Date(`${L.date}T${L.time}:00`);
    const pos = await computePositions(dt, L.lat, L.lon);

    L.asc = pos.asc;
    L.mc  = pos.mc;
    L.planets = pos.planets;
    L.houseSigns = pos.houseSigns;
    L.planetHouses = pos.planetHouses;

    return L;
}

/* ------------------------------------------------------------
   레이어 가시성 on/off
------------------------------------------------------------ */
export function toggleLayer(index) {
    if(!layers[index]) return;
    layers[index].visible = !layers[index].visible;
}

/* ------------------------------------------------------------
   레이어 삭제
------------------------------------------------------------ */
export function deleteLayer(index) {
    if(!layers[index]) return;
    layers.splice(index, 1);
    if(activeIndex >= layers.length) activeIndex = layers.length - 1;
}

/* ------------------------------------------------------------
   전체 초기화
------------------------------------------------------------ */
export function clearLayers() {
    layers = [];
    activeIndex = 0;
}
