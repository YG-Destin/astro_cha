/* ============================================================
   rotation_engine.mjs
   — 경량 온라인 차트 회전 전담 엔진
   — drawChart()는 호출하지 않음 (ui_engine.mjs에서 호출)
============================================================ */

let rotationDeg = 0;     // 현재 회전값 (0 ~ 360)
let dragging = false;
let lastX = 0;

/* ------------------------------------------------------------
   외부에서 현재 회전값 읽기
------------------------------------------------------------ */
export function getRotation(){
    return rotationDeg;
}

/* ------------------------------------------------------------
   외부에서 회전값 세팅
------------------------------------------------------------ */
export function setRotation(deg){
    rotationDeg = ((deg % 360) + 360) % 360;
}

/* ------------------------------------------------------------
   회전 증가
------------------------------------------------------------ */
export function rotate(delta){
    rotationDeg = ((rotationDeg + delta) % 360 + 360) % 360;
}

/* ------------------------------------------------------------
   SVG 회전 이벤트 연결
   (drawChart는 호출하지 않음 → UI 엔진에서 처리)
------------------------------------------------------------ */
export function attachRotationEvents(svg, onRotateCallback){
    if(!svg) return;

    /* ------------------------------
       MOUSE
    ------------------------------ */
    svg.addEventListener("mousedown", e=>{
        dragging = true;
        lastX = e.clientX;
    });

    svg.addEventListener("mousemove", e=>{
        if(!dragging) return;
        const dx = e.clientX - lastX;
        lastX = e.clientX;

        rotationDeg = ((rotationDeg - dx * 0.5) % 360 + 360) % 360;

        if(onRotateCallback) onRotateCallback(rotationDeg);
    });

    svg.addEventListener("mouseup", ()=> dragging=false);
    svg.addEventListener("mouseleave", ()=> dragging=false);

    /* ------------------------------
       TOUCH
    ------------------------------ */
    svg.addEventListener("touchstart", e=>{
        dragging = true;
        lastX = e.touches[0].clientX;
    });

    svg.addEventListener("touchmove", e=>{
        if(!dragging) return;
        const dx = e.touches[0].clientX - lastX;
        lastX = e.touches[0].clientX;

        rotationDeg = ((rotationDeg - dx * 0.5) % 360 + 360) % 360;

        if(onRotateCallback) onRotateCallback(rotationDeg);
    });

    svg.addEventListener("touchend", ()=> dragging=false);
}
