lcg_seed dw 42  ; сид по умолчанию

; Возвращает следующее число последовательности
; Результат в AX
lcg_next:
    push dx

    mov ax,[lcg_seed]
    mov dx, 25173
    mul dx
    add ax, 13849
    mov [lcg_seed], ax

    pop dx
    ret