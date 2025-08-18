export function gridStep(zoom: number): number {
    const base = 100; 

    const raw = base / zoom;
    const pow10 = Math.pow(10, Math.floor(Math.log10(raw)));
    const fraction = raw / pow10;

    let step;
    if (fraction < 2) step = 1;
    else if (fraction < 5) step = 2;
    else step = 5;

    return step * pow10;
}