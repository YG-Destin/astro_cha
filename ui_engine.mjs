/* ============================================================
   ui_engine.mjs
   — 경량 온라인 버전 UI 연결 엔진
   — HTML 이벤트 + 레이어 + 회전 + 차트 렌더 총괄
============================================================ */

import { createDefaultLayer, createLayer, getLayers, getActiveLayer, setActiveLayer, updateLayer, deleteLayer, toggleLayer } from "./layers.mjs";
import { getRotation, setRotation, attachRotationEvents } from "./rotation_engine.mjs";
import { drawChart } from "./drawChart.mjs";

/* ------------------------------------------------------------
   DOM 요소
------------------------------------------------------------ */
const svg = document.getElementById("chart");
const layerPanel = document.getElementById("layer-panel");
const layerSettings = document.getElementById("layer-settings");
const addBtn = document.getElementById("add-layer-btn");   // 지니님 HTML에 있을 경우 연결됨
const applyBtn = document.getElementById("apply-layer-btn"); // 설정 적용 버튼

/* ------------------------------------------------------------
   초기 실행
------------------------------------------------------------ */
export async function initUI() {
    // 1) 초기 레이어 1개 생성
    const L = await createDefaultLayer();

    // 2) UI 갱신
    refreshLayerPanel();
    refreshLayerSettings();

    // 3) 회전 이벤트 연결
    attachRotationEvents(svg, ()=>{
        const A = getActiveLayer();
        drawChart(svg, A, getRotation());
    });

    // 4) 첫 렌더링
    drawChart(svg, L, 0);

    // 5) 버튼 이벤트 등록 (존재하는 경우)
    if(addBtn) addBtn.addEventListener("click", onAddLayer);
    if(applyBtn) applyBtn.addEventListener("click", onApplyLayer);
}


/* ============================================================
   레이어 패널 그리기
============================================================ */
export function refreshLayerPanel() {
    const layers = getLayers();
    layerPanel.innerHTML = "";

    layers.forEach((L, i) => {
        const div = document.createElement("div");
        div.className = "layer-row" + (i === layers.indexOf(getActiveLayer()) ? " active-layer" : "");

        div.innerHTML = `
            <input type="checkbox" ${L.visible ? "checked" : ""} data-act="toggle" data-i="${i}">
            <span class="layer-name" data-act="select" data-i="${i}">${L.name}</span>
            <button data-act="delete" data-i="${i}">삭제</button>
        `;

        layerPanel.appendChild(div);
    });

    // 이벤트 위임
    layerPanel.querySelectorAll("[data-act]").forEach(el => {
        const i = Number(el.dataset.i);
        const act = el.dataset.act;

        el.onclick = () => {
            if(act === "toggle"){
                toggleLayer(i);
            } else if(act === "select"){
                setActiveLayer(i);
                refreshLayerSettings();
            } else if(act === "delete"){
                deleteLayer(i);
            }

            const A = getActiveLayer();
            refreshLayerPanel();
            refreshLayerSettings();
            if(A) drawChart(svg, A, getRotation());
        };
    });
}


/* ============================================================
   레이어 설정 패널
============================================================ */
export function refreshLayerSettings() {
    const L = getActiveLayer();
    if(!L) {
        layerSettings.innerHTML = "<p>선택된 레이어 없음</p>";
        return;
    }

    layerSettings.innerHTML = `
        <b>이름</b>
        <input id="LS_name" value="${L.name}">

        <b>날짜</b>
        <input id="LS_date" type="date" value="${L.date}">

        <b>시간</b>
        <input id="LS_time" type="time" value="${L.time}">

        <b>위도</b>
        <input id="LS_lat" type="number" step="0.0001" value="${L.lat}">

        <b>경도</b>
        <input id="LS_lon" type="number" step="0.0001" value="${L.lon}">

        <button id="apply-layer-btn">적용</button>
    `;

    // 적용 버튼 이벤트 다시 연결
    const btn = document.getElementById("apply-layer-btn");
    btn.onclick = onApplyLayer;
}


/* ============================================================
   이벤트 핸들러
============================================================ */
async function onAddLayer(){
    const today = new Date();
    const dateStr = today.toISOString().slice(0,10);
    const timeStr = today.toTimeString().slice(0,5);

    await createLayer({
        name: `Layer ${getLayers().length + 1}`,
        date: dateStr,
        time: timeStr,
        lat: 37.5665,
        lon: 126.9780
    });

    refreshLayerPanel();
    refreshLayerSettings();
    drawChart(svg, getActiveLayer(), getRotation());
}


async function onApplyLayer(){
    const L = getActiveLayer();
    if(!L) return;

    const name = document.getElementById("LS_name").value;
    const date = document.getElementById("LS_date").value;
    const time = document.getElementById("LS_time").value;
    const lat  = parseFloat(document.getElementById("LS_lat").value);
    const lon  = parseFloat(document.getElementById("LS_lon").value);

    await updateLayer(getLayers().indexOf(L), { name, date, time, lat, lon });

    refreshLayerPanel();
    refreshLayerSettings();
    drawChart(svg, getActiveLayer(), getRotation());
}
