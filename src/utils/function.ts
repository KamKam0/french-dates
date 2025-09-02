interface DateFirstWeekResult {
    type: "plus" | "minus";
    value: number;
}

/**
 * Calcule la date du premier jour de la première semaine d'une année
 * @param year - L'année pour laquelle calculer la première semaine
 * @returns Date du premier jour de la première semaine
 */
export function get_date_first_week(year: number): Date {
    const first_day = new Date(`01 01 ${year}`).toString();
    const first_day_name = first_day.split(" ")[0];
    let minus: number = 0;
    let plus: number = 0;
    let action: boolean = false;
    
    switch (first_day_name) {
        case "Mon":
            action = false;
            minus = 0;
            break;
        case "Tue":
            action = true;
            minus = 1;
            break;
        case "Wed":
            action = true;
            minus = 2;
            break;
        case "Thu":
            action = true;
            minus = 3;
            break;
        case "Fri":
            action = true;
            plus = 3;
            break;
        case "Sat":
            action = true;
            plus = 2;
            break;
        case "Sun":
            action = true;
            plus = 1;
            break;
    }
    
    let def_date: string | DateFirstWeekResult;
    if (action) {
        if (plus > 0) {
            def_date = { type: "plus", value: plus };
        } else {
            def_date = { type: "minus", value: minus };
        }
    } else {
        def_date = `01 01 ${year}`;
    }
    
    if (typeof def_date === "object") {
        if (def_date.type === "minus") {
            def_date = `${31 - def_date.value} 12 ${year - 1}`;
        } else {
            const dayStr = (1 + def_date.value).toString().padStart(2, '0');
            def_date = `${dayStr} 01 ${year}`;
        }
    }

    const dateParts = def_date.split(" ");
    return new Date(`${dateParts[2]}-${dateParts[1]}-${dateParts[0]}T00:00:00.000Z`);
}
