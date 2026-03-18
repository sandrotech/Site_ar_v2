// data/lojas.ts

// Tipo base atual + campos opcionais para futura expansão
export interface Loja {
    id: number;
    nome: string;
    lat: number;
    lng: number;

    // opcionais (caso você queira enriquecer depois)
    slug?: string;
    endereco?: string;
    telefone?: string;
    horario?: string;
    estacionamento?: string;
    img?: string;
    maps?: string;
}

export const lojas: Loja[] = [
    { id: 1, nome: "01 Ildefonso Albano", lat: -3.7408333, lng: -38.5161111 },
    { id: 2, nome: "02 Serrinha", lat: -3.787502, lng: -38.547114 },
    { id: 3, nome: "03 Oliveira Paiva", lat: -3.7955192, lng: -38.4901696 },
    { id: 4, nome: "04 Henrique Jorge", lat: -3.7598485, lng: -38.5862171 },
    { id: 5, nome: "05 José Walter", lat: -3.8307577, lng: -38.560396 },
    { id: 6, nome: "06 Pinto Madeira", lat: -3.7337728, lng: -38.5137103 },
    { id: 7, nome: "08 Vila Velha", lat: -3.723413, lng: -38.5964658 },
    { id: 8, nome: "09 Maracanaú", lat: -3.8818758, lng: -38.6253987 },
    { id: 9, nome: "10 Matriz", lat: -3.7960449, lng: -38.4990444 },
    { id: 10, nome: "11 Virgílio Távora", lat: -3.7345217, lng: -38.49224 },
    { id: 11, nome: "12 Castelo Branco", lat: -3.7048575, lng: -38.5779713 },
    { id: 12, nome: "13 J da Penha", lat: -3.7373339, lng: -38.5202092 },
    { id: 13, nome: "14 13 de Maio", lat: -3.7495749, lng: -38.5285489 },
    { id: 14, nome: "15 Osório de Paiva", lat: -3.8111212, lng: -38.6089376 },
    { id: 15, nome: "16 Frei Cirilo", lat: -3.81921, lng: -38.4962676 },
    { id: 16, nome: "17 Joaquim Felício", lat: -3.8301553, lng: -38.4875851 },
    { id: 17, nome: "18 Waldir Diogo", lat: -3.8009706, lng: -38.5869203 },
    { id: 18, nome: "19 João Carlos + B7", lat: -3.7827221, lng: -38.5537004 },
    { id: 19, nome: "20 José Leon", lat: -3.7883551, lng: -38.5020692 },
    { id: 20, nome: "21 Perimetral", lat: -3.7501713, lng: -38.5847603 },
    { id: 21, nome: "22 Antônio Sales", lat: -3.7440426, lng: -38.5079914 },
    { id: 22, nome: "23 Siqueira", lat: -3.788804, lng: -38.5859625 },
    { id: 23, nome: "24 Eng Santana Júnior", lat: -3.7354422, lng: -38.4816227 },
    { id: 24, nome: "25 São Paulo + B7", lat: -3.7217146, lng: -38.5402437 },
    { id: 25, nome: "26 Padre A.Tomás", lat: -3.7412158, lng: -38.4958671 },
    { id: 26, nome: "27 Tibúrcio Cavalcante", lat: -3.7411765, lng: -38.5041531 },
    { id: 27, nome: "28 Jovita Feitosa", lat: -3.7404526, lng: -38.5602726 },
    { id: 28, nome: "29 Fátima", lat: -3.753267, lng: -38.5276235 },
    { id: 29, nome: "30 Beni de Carvalho", lat: -3.7456007, lng: -38.4957256 },
    { id: 30, nome: "32 Maraponga + B7", lat: -3.7918263, lng: -38.5671378 },
    { id: 31, nome: "33 Kennedy", lat: -3.7299324, lng: -38.5690277 },
    { id: 32, nome: "34 Edilson Brasil Soares", lat: -3.7888981, lng: -38.4759777 },
    { id: 33, nome: "35 Francisco Sá", lat: -3.7199763, lng: -38.5490446 },
    { id: 34, nome: "36 Eusébio", lat: -3.87933, lng: -38.4624029 },
    { id: 35, nome: "37 Passaré", lat: -3.7910006, lng: -38.5373543 },
    { id: 36, nome: "38 Washington Soares", lat: -3.8194224, lng: -38.4817816 },
    { id: 37, nome: "39 Mondubim", lat: -3.8107634, lng: -38.5740619 },
    { id: 38, nome: "40 João Pessoa", lat: -3.7567707, lng: -38.5531553 },
    { id: 39, nome: "42 João XXIII + B7", lat: -3.7731033, lng: -38.5736512 },
    { id: 40, nome: "43 Barão do Rio Branco", lat: -3.7428723, lng: -38.5333842 },
    { id: 41, nome: "44. Barão de Sobral (E)", lat: -3.767583, lng: -38.553127 },
    { id: 42, nome: "45 Pátio Oliveira Paiva", lat: -3.7962932, lng: -38.4937534 },
    { id: 43, nome: "47 Gomes de Matos_Express", lat: -3.7632992, lng: -38.5477358 },
];

// opcional: permitir import default também
export default lojas;
