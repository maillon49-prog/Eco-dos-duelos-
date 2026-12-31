const treino=['Manju das Dez Mil Mãos','Sabre-X Airbellum','Sabre-XX Faultroll','Raigeki','Gota Proibida','Florescer de Cinzas & Primavera Feliz']
const decks={
Mitsurugi:`Manju das Dez Mil Mãos
3 Florescer de Cinzas & Primavera Feliz
Serpente da Espada Noturna
Mitsurugi no Mikoto, Kusanagi
3 Mitsurugi no Mikoto, Saji
3 Mitsurugi no Mikoto, Aramasa
Mitsurugi no Miko, Wousu
3 Ame no Murakumo no Mitsurugi
Futsu no Mitama no Mitsurugi
3 Pote da Extravagância
3 Gota Proibida
3 Orações de Mitsurugi
2 Ritual de Mitsurugi
Espelho de Mitsurugi
Magatama de Mitsurugi
Limite Sagrado de Mitsurugi
Erupção Negra
Raigeki
3 Pré-preparação de Ritos
3 Impermanência Infinita
Grande Purificação de Mitsurugi
#
Hordeum Maligno Cavaleiro Exciton
Dragão Tornado
Número 90: Senhor de Fóton de Olhos das Galáxias
Dragão de Luz @Ignister
Super Matador Estelar TY-PHON - Crise Celeste
2 I:P Mascarena
2 Dharc, o Encantador das Trevas, Sombrio
2 Daina Mondo
2 S:P Pequena Cavaleira
Aegaion, o Castrum Marítimo`,
'Sabre-X':`Sabre-X Airbellum
Sabre-X Palomuro
Sabre-X Pashuul
3 Sabre-XX Faultroll
Sabre-XX Ragigura
Sabre-XX Cavaleiro Fulelmo
2 Sabre-XX Garsem
Sabre-XX Emmersblade
3 Sabre-XX Cavaleiro Boggart
Sabre-XX Darksoul
2 Sabre-X Pellina
2 Sabre-X Bruno
Multelegante Purulia
Multelegante Fuwalos
Multelegante Meowls
Teleporte de Emergência
Corte de Sabre
3 Formação de Fogo - Tenki
3 O Segundo Chamado de Gottoms
Pote da Prosperidade
Mundo Pequeno
Estocada da Tática Tripla
Combinação do Sabre
2 Chamada Emergencial de Gottoms
Buraco-Sabre
Canhão Destrutivo Daruma Carma
Chifre Negro Celestial
Chamado dos Assombrados
#
2 Verme da Névoa
Sabre-X Urbellum
Dragão da Rosa Negra
Barkion de Naturia
Sabre-XX Hyunlei
Sabre-X Souza
Castelo nas Nuvens
Dragão do Luar da Rosa Negra
Crocodragão Voraz Arquetis
Espadalma Soberano Supremo - Chengying
Comandante Souza, Mestre da Espada
Sabre-X Gottoms`,
'Força Celeste':`3 Força Celeste - Ás - Raye
2 Força Celeste - Ás - Roze
2 Nibiru, o Ser Primitivo
Força Celeste - Mecha - Sabre Adil
2 Força Celeste - Mobilizar - Engajar!
3 Força Celeste - Mobilizar - Conexão!
3 Força Celeste - Mecha - Gancho Viúva
2 Força Celeste - Manobra - Pós-combustão!
Força Celeste - Manobra - Bloqueio de Sinal!
Força Celeste - Mecha - Drones Zangões
Força Celeste - Mecha - Impulsionador Águia
Força Celeste - Mecha - Canhão Tubarão
Força Celeste - Mecharsenal - Base Hércules
Força Celeste - Módulo Mecha - Multifunção
Força Celeste - Espaço Aéreo - Área Zero
Força Celeste - Manobra Especial - Lemnisporta!
2 Raigeki
2 Tempestade de Relâmpagos
Espanador de Penas da Harpia
3 Goblin Inexperiente
Reforço do Exército
Estocada da Tática Tripla
2 Tufão Espacial Místico
Nevasca
Oferenda dos Condenados
#
2 Força Celeste - Ás - Kagari
2 Força Celeste - Ás - Shizuku
2 Força Celeste - Ás - Hayate
Força Celeste - Ás - Kaina
Força Celeste - Ás - Zeke
Força Celeste - Ás - Azalea
Força Celeste - Ás - Camellia
Força Celeste - Ás = Zero
Manobra Combinada - Engajar Zero!
Força Cirúrgica - S.P.E.C.T.R.A.
Protótipo de Força Celeste - Ás - Amatsu`}
const catalog=new Map()
for(const [deck,list] of Object.entries(decks)){
 let zona='Principal'
 for(const row of list.split('\n')){
  if(row==='#'){zona='Adicional';continue}
  const name=row.replace(/^\d+ /,'')
  if(!catalog.has(name))catalog.set(name,[])
  catalog.get(name).push({deck,zona,qtd:Number(row[0])||1})
 }
}
