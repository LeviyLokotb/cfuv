org 0x7C00
bits 16

mov ah, 0x0E
mov al, 'A'
int 0x10

cli
hlt

times 510-($-$$) db 0
dw 0xAA55 ; сигнатура загрузочного сектора BIOS (итого 512 байт)