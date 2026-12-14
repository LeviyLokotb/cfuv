; Читает число до пробела или перевода строки, максимум 2 байта
; Возвращает: AX, считанное число
readn:
    push si
    push bx
    push dx

    mov bx,0
    mov si,0 ; аккумулятор
    readn_loop:
        ; Чтение
        mov ah, 0
        int 0x16

        cmp al,' ' ;
        je readn_break
        cmp al,0x0D ; CR
        je readn_break

        ; проверка на цифру
        cmp al,'0'
        jb readn_loop
        cmp al,'9'
        ja readn_loop

        sub al,'0' ; в al цифра
        ; умножаем
        mov ah, 0
        mov bx,ax

        mov ax,si
        mov dx,10
        mul dx
        jc readn_break ; si прежнее

        ; заносим в аккумулятор
        add ax,bx
        jc readn_break ; si прежнее
        mov si,ax

        ; эхо (только успешный ввод)
        mov ax,bx
        add al,'0'
        mov bx,0
        mov ah, 0x0E
        int 0x10

        jmp readn_loop

    readn_break:
    mov ax, si

    pop dx
    pop bx
    pop si
    ret