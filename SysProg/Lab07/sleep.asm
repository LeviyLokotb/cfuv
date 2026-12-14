; Ждёт указанное число миллисекунд
; Параметр 1: 2 байта, число -- время ожидания
sleep:
    push bp
    mov bp,sp
    push ax
    push cx
    push dx

    ; Параметры
    mov ax, [bp+4] ; параметр 1

    ; мс -> мкс
    mov dx, 1000
    mul dx
    ; dx:ax -> cx:dx
    mov cx,dx
    mov dx,ax

    ; Ожидание
    mov ah, 0x86
    int 0x15

    pop dx
    pop cx
    pop ax
    pop bp
    ret