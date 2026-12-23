"use strict";
/* Languages in the mock. In the real product AI translates; here every translation is written by hand.
   The site is written in English. UI_PT holds the Portuguese texts, TALK the invented people's messages. */
const LANGS = { en:"English", pt:"Português" };
const LANGNAME = { en:{en:"English",pt:"Portuguese",es:"Spanish"}, pt:{en:"inglês",pt:"português",es:"espanhol"} };
const UI_PT = {
"Skip to the page":"Ir para a página","Demo. The people and replies are invented":"Demonstração. As pessoas e as respostas são inventadas",", and nothing you type leaves this browser":" e nada do que você escreve sai deste navegador","Start over":"Recomeçar",
"Cards":"Cartões","Conversations":"Conversas","You":"Você","Main":"Principal","Language":"Idioma","This demo has two languages. The real site will be available in any.":"Esta demonstração tem dois idiomas. O site real estará disponível em qualquer um.",
"Lesche: start with a question":"Lesche: comece com uma pergunta",
"Bring a question. Think it through with other people.":"Traga uma pergunta. Pense nela com outras pessoas.",
"Write one card. We look for people who have lived it, studied it or are simply curious. One is enough to start, and up to four of you can talk.":"Escreva um cartão. Procuramos pessoas que viveram isso, estudaram isso ou só têm curiosidade. Uma já basta para começar, e até quatro podem conversar.",
"Or answer another person's card":"Ou responda ao cartão de outra pessoa","What do you want to talk about?":"Sobre o que você quer conversar?","Continue the card":"Continuar o cartão","Deleted.":"Apagado.","Undo":"Desfazer",
"Is it worth starting over at 50?":"Vale a pena recomeçar aos 50?","Your card":"Seu cartão","Only the first question is required.":"Só a primeira pergunta é obrigatória.","Draft the rest for me":"Escreva o resto para mim","What should we take as given?":"O que devemos dar como certo?","What kind of talk?":"Que tipo de conversa?","Choose as many as you like.":"Escolha quantas quiser.",
"Learn":"Aprender","Debate":"Debater","Create":"Criar","Support":"Apoio","Something else":"Outra coisa","What kind, in your words?":"Que tipo, nas suas palavras?","What would you like to leave with?":"Com o que você gostaria de sair?",
"This depends on changing the other person. Try something you could leave with either way, such as “understand why people disagree with me”.":"Isso depende de mudar a outra pessoa. Tente algo que você possa levar de qualquer forma, como “entender por que as pessoas discordam de mim”.",
"Who do you want to talk with?":"Com quem você quer conversar?","They may have lived it, studied it or just be curious. Leave this empty for anyone.":"Podem ter vivido isso, estudado isso ou só ter curiosidade. Deixe em branco para qualquer pessoa.","What should bring them to it?":"O que deve trazê-las ao assunto?",
"Lived it":"Viveu isso","Studied it":"Estudou isso","Curious about it":"Tem curiosidade","Find people":"Encontrar pessoas","Money matters, but it isn't the main point.":"Dinheiro importa, mas não é o principal.","Tell stories":"Contar histórias","Two or three things to consider before deciding.":"Duas ou três coisas para pensar antes de decidir.","People who left a stable life, or wonder about it.":"Pessoas que deixaram uma vida estável, ou pensam nisso.",
"Looking for people":"Procurando pessoas","You can start as soon as one person fits. Others can join later.":"Você pode começar assim que uma pessoa combinar. Outras podem entrar depois.","Your card stays open. You can leave, and we'll tell you when the first person fits. Each day we look a little wider.":"Seu cartão continua aberto. Você pode sair, e avisamos quando a primeira pessoa combinar. A cada dia ampliamos um pouco a busca.","Skip ahead two days":"Avançar dois dias","Answer a card while you wait":"Responder a um cartão enquanto espera","Close this card":"Fechar este cartão",
"They fit who you described. You can start now, and up to two more people can join later.":"Combina com quem você descreveu. Você pode começar agora, e até mais duas pessoas podem entrar depois.","Not an exact fit for who you described, but open to your question. You can start now, and up to two more people can join later.":"Não é exatamente quem você descreveu, mas quer falar da sua pergunta. Você pode começar agora, e até mais duas pessoas podem entrar depois.",
"What brings them to it":"O que traz essa pessoa ao assunto","Has lived it":"Viveu isso","Has studied it":"Estudou isso","Is curious about it":"Tem curiosidade sobre isso","About what you take as given":"Sobre o que você dá como certo","You left this open, and so do they.":"Você deixou em aberto, e essa pessoa também.","Accepts it as a starting point.":"Aceita como ponto de partida.","Would like to leave with":"Gostaria de sair com","A reason to look at my own answer again.":"Um motivo para rever a minha própria resposta.","Style":"Estilo",
"Likes to go deep, replies slowly":"Gosta de ir fundo, responde devagar","Asks more than he tells":"Pergunta mais do que conta","Direct and warm":"Direta e calorosa","Thinks out loud, short messages":"Pensa em voz alta, mensagens curtas",
"My cards":"Meus cartões","For you":"Para você","wanting to talk with you":"querendo conversar com você","Write a card":"Escrever um cartão","Someone wants to talk with you":"Alguém quer conversar com você","We never say which part of your profile made you a fit.":"Nunca dizemos que parte do seu perfil fez você combinar.","Read the card":"Ler o cartão","Not now":"Agora não","Recommended cards":"Cartões recomendados","Chosen from what you bring. Up to four people can take part in each.":"Escolhidos a partir do que você traz. Até quatro pessoas podem participar de cada um.","Tell us what you bring":"Conte o que você traz",", and these will fit you better. Up to four people can take part in each.":", e eles vão combinar melhor com você. Até quatro pessoas podem participar de cada um.","Nothing new for you right now. We'll keep looking.":"Nada novo para você agora. Vamos continuar procurando.","You have no open cards.":"Você não tem cartões abertos.",
"Should you let your children see you struggle?":"Você deve deixar seus filhos verem suas dificuldades?","What do you say to someone who is grieving?":"O que dizer a alguém que está de luto?","How could a street become a place where neighbors talk?":"Como uma rua pode virar um lugar onde os vizinhos conversam?","Who they want to talk with":"Com quem quer conversar","Anyone who has studied this, or remembers it as a child.":"Quem estudou isso, ou lembra disso da infância.","Anyone. You don't need to have lost someone.":"Qualquer pessoa. Não precisa ter perdido alguém.","Anyone curious about why some places feel close.":"Quem tem curiosidade sobre por que alguns lugares são acolhedores.","People who left a stable life, or nearly did.":"Pessoas que deixaram uma vida estável, ou quase.","We both want them to be all right.":"Nós dois queremos que eles fiquem bem.","The best argument against what I do now.":"O melhor argumento contra o que eu faço hoje.","There is no perfect sentence.":"Não existe frase perfeita.","To stop avoiding a friend.":"Parar de evitar um amigo.","No budget, and nobody in charge.":"Sem orçamento e sem ninguém no comando.","One small thing to try this month.":"Uma coisa pequena para tentar este mês.",
"learn":"aprender","debate":"debater","create something":"criar algo","find support":"encontrar apoio",
"Your half":"A sua metade","Yes":"Sim","I'd question it":"Eu questionaria","What brings you to it?":"O que traz você ao assunto?","Not for me":"Não é para mim",
"See your cards":"Ver seus cartões","Card and options":"Cartão e opções","What we take as given":"O que damos como certo","Kind of talk":"Tipo de conversa","What you'd like to leave with":"Com o que você gostaria de sair","Make a new card from this":"Criar um novo cartão a partir daqui","What question is still open?":"Que pergunta continua em aberto?","Suggest an idea to keep":"Sugerir uma ideia para guardar","What idea is worth keeping?":"Que ideia vale a pena guardar?","No names and no personal stories. It's kept only if everyone here agrees.":"Sem nomes e sem histórias pessoais. Só fica guardada se todos aqui concordarem.","Ask everyone":"Perguntar a todos","Leave this conversation":"Sair desta conversa",
"You can all reply whenever it suits you, each in your own language.":"Todos podem responder quando quiserem, cada um no seu idioma.","You can all reply whenever it suits you.":"Todos podem responder quando quiserem.","Jump to latest":"Ir para a mais recente","Your reply":"Sua resposta","This may tell people who you are or where to find you.":"Isso pode revelar quem você é ou onde encontrar você.","Send it anyway":"Enviar mesmo assim","Send":"Enviar","Messages":"Mensagens","See original":"Ver original","See translation":"Ver tradução",
"The others can keep talking. You won't see this conversation anymore.":"Os outros podem continuar conversando. Você não verá mais esta conversa.","You won't see this conversation anymore.":"Você não verá mais esta conversa.","Stay":"Ficar","Leave":"Sair","Everyone agreed. The idea is kept.":"Todos concordaram. A ideia foi guardada.",
"What you bring":"O que você traz","Things you've lived, studied or are curious about. None counts more than another, and this isn't a résumé. Only you ever tell these to anyone.":"Coisas que você viveu, estudou ou que despertam sua curiosidade. Nenhuma vale mais que outra, e isto não é um currículo. Só você conta isso a alguém.","What we know about you":"O que sabemos sobre você","What has changed how you see things?":"O que mudou o seu jeito de ver as coisas?","What do you understand that others often get wrong?":"O que você entende e os outros costumam entender errado?","What can't you stop wondering about?":"Sobre o que você não para de se perguntar?","What we keep from this":"O que guardamos disso","Only these few words. Change them if they say too much.":"Só estas poucas palavras. Mude se disserem demais.","How do you know it?":"Como você sabe disso?","How may we use this?":"Como podemos usar isso?","Don't use":"Não usar","Add another":"Adicionar outra","What you tend to believe":"No que você costuma acreditar","Private. We look for people who differ a little, not completely.":"Particular. Procuramos pessoas que pensem um pouco diferente, não totalmente.","Most people can change if they want to":"A maioria das pessoas pode mudar, se quiser","Agree":"Concordo","Disagree":"Discordo","Family comes before personal plans":"A família vem antes dos planos pessoais","Some questions are better left alone":"É melhor não mexer em algumas perguntas","Saved in this browser as you type.":"Salvo neste navegador enquanto você escreve.",
"We don't ask who you are. We keep only what you approve, this page shows all of it, and you can delete it anytime.":"Não perguntamos quem você é. Guardamos só o que você aprova, esta página mostra tudo, e você pode apagar quando quiser.","Nickname":"Apelido","What people see in a conversation. Please don't use your full name.":"O que as pessoas veem em uma conversa. Por favor, não use seu nome completo.","Themes":"Temas","Used to find people for a question. They never see why you were chosen.":"Usados para encontrar pessoas para uma pergunta. Elas nunca veem por que você foi escolhido.","Delete":"Apagar","Beliefs":"Crenças","Used only for matching, and never shown to anyone.":"Usadas só para combinar pessoas, e nunca mostradas a ninguém.","Open cards":"Cartões abertos","Visible to people who may want to talk about them.":"Visíveis para quem pode querer conversar sobre eles.","Kept in full, so you can come back to them. Seen only by the people in them.":"Guardadas por inteiro, para você poder voltar a elas. Só quem participa pode ver.","Ideas you agreed to share":"Ideias que você aceitou compartilhar","Everyone in the talk agreed":"Todos na conversa concordaram","Contact":"Contato","Nothing kept.":"Nada guardado.","What we never ask for":"O que nunca pedimos","Your real name, photo, employer, exact age or address.":"Seu nome real, foto, empregador, idade exata ou endereço.","What we can't promise":"O que não podemos prometer","People may recognize you from what you choose to tell them. We warn you before you send details that could identify you.":"As pessoas podem reconhecer você pelo que você decide contar. Avisamos antes de você enviar detalhes que possam identificar você.","Delete everything":"Apagar tudo","This deletes your themes, cards, conversations and ideas. It can't be undone.":"Isto apaga seus temas, cartões, conversas e ideias. Não dá para desfazer.","Keep it":"Manter","Deleted. You can undo this.":"Apagado. Você pode desfazer.","Restored.":"Restaurado.","Everything was deleted.":"Tudo foi apagado.","Draft added. Change anything that isn't true for you.":"Rascunho adicionado. Mude o que não for verdade para você.",
"We are all here to think, and nobody has to be the expert.":"Estamos todos aqui para pensar, e ninguém precisa ser especialista.","Two or three things I hadn't considered.":"Duas ou três coisas em que eu não tinha pensado.","The strongest argument against what I think now.":"O argumento mais forte contra o que penso agora.","To feel less alone with this.":"Sentir-me menos só com isso.","Something I didn't have when we started.":"Algo que eu não tinha quando começamos.","Anyone who has lived this, studied it or keeps wondering about it.":"Quem viveu isso, estudou isso ou vive se perguntando sobre isso.",
"Started again in a new place":"Recomeçou em um novo lugar","Changed direction in work":"Mudou de rumo no trabalho","Family and care":"Família e cuidado","Living with loss":"Conviver com a perda","Faith and doubt":"Fé e dúvida","Health and limits":"Saúde e limites","Asking why":"Perguntar por quê","Something that changed my view":"Algo que mudou a minha visão",
"Nobody has accepted yet":"Ninguém aceitou ainda",
"It's still offered to people who fit. A card can have more than one conversation.":"Ele continua sendo oferecido a pessoas que combinam. Um cartão pode ter mais de uma conversa.",
"The conversation opens as soon as one person accepts. Others can ask to join later.":"A conversa abre assim que uma pessoa aceita. Outras podem pedir para entrar depois.",
"Your card stays open. You can leave, and we'll tell you when someone accepts. Each day we look a little wider.":"Seu cartão continua aberto. Você pode sair, e avisamos quando alguém aceitar. A cada dia ampliamos um pouco a busca.",
"Conversations about this card":"Conversas sobre este cartão",
"Start another conversation":"Começar outra conversa",
"It stops being offered. Your conversations go on.":"Ele deixa de ser oferecido. Suas conversas continuam.",
"Nobody new yet.":"Ninguém novo ainda.",
"Your conversation is open. Other people can ask to join, up to four in all.":"A sua conversa está aberta. Outras pessoas podem pedir para entrar, até quatro no total.",
"Go to the conversation":"Ir para a conversa",
"1 conversation":"1 conversa",
"accepted":"aceitos",
"You asked to join. Waiting for an answer.":"Você pediu para entrar. Esperando uma resposta.",
"Hide it from someone?":"Esconder de alguém?",
"People you've talked with before. They won't see this conversation, and they won't be told.":"Pessoas com quem você já conversou. Elas não verão esta conversa e não serão avisadas.",
"People you blocked won't see it either.":"Quem você bloqueou também não verá.",
"You asked to join":"Você pediu para entrar",
"Any one of them can accept you. You can leave this page, and we'll tell you.":"Qualquer uma dessas pessoas pode aceitar você. Você pode sair desta página, e nós avisamos.",
"Withdraw my request":"Retirar meu pedido",
"Ask to join them":"Pedir para entrar",
"A message to them":"Uma mensagem para o grupo",
"Any one of them can accept you.":"Qualquer uma dessas pessoas pode aceitar você.",
"Send the request":"Enviar o pedido",
"Accept and start talking":"Aceitar e começar a conversar",
"Start the conversation":"Começar a conversa",
"Another conversation":"Outra conversa",
"Same card, new group. People the card is offered to can ask to join, and you decide who comes in.":"Mesmo cartão, novo grupo. As pessoas que recebem o cartão podem pedir para entrar, e você decide quem entra.",
"You started this conversation. You'll see here when someone asks to join.":"Você começou esta conversa. Você verá aqui quando alguém pedir para entrar.",
"No conversations yet. One opens when someone accepts a card.":"Nenhuma conversa ainda. Uma se abre quando alguém aceita um cartão.",
"Message deleted":"Mensagem apagada",
"Waiting for people to ask to join":"Esperando pedidos para entrar",
"Delete it for everyone?":"Apagar para todos?",
"Keep":"Manter",
"You won't see this conversation anymore. Your card stays open for other people.":"Você não verá mais esta conversa. Seu cartão continua aberto para outras pessoas.",
"Only you so far. Up to 4 people.":"Só você por enquanto. Até 4 pessoas.",
"Only you so far":"Só você por enquanto",
"Closed to new people.":"Fechada para novas pessoas.",
"Hidden from, and they don't know":"Escondida de, e sem que saibam",
"Open to new people":"Abrir para novas pessoas",
"Close to new people":"Fechar para novas pessoas",
"Start another conversation about this card":"Começar outra conversa sobre este cartão",
"Report":"Denunciar",
"Which messages?":"Quais mensagens?",
"Only the ones you choose are sent, to the people who run Lesche. Nobody here is told.":"Só as que você escolher são enviadas, para quem cuida do Lesche. Ninguém aqui é avisado.",
"Choose at least one message.":"Escolha pelo menos uma mensagem.",
"Anything to add? (optional)":"Quer acrescentar algo? (opcional)",
"Send the report":"Enviar a denúncia",
"Report sent. Nobody here was told. In this demo it goes nowhere.":"Denúncia enviada. Ninguém aqui foi avisado. Nesta demonstração, ela não vai a lugar nenhum.",
"Report sent. Nobody here was told.":"Denúncia enviada. Ninguém aqui foi avisado.",
"You can also leave this conversation, just below.":"Você também pode sair desta conversa, logo abaixo.",
"You closed this conversation to new people.":"Você fechou esta conversa para novas pessoas.",
"You opened this conversation to new people.":"Você abriu esta conversa para novas pessoas.",
"Blocked. They won't be told.":"Bloqueio feito. A pessoa não será avisada.",
"Use for matching":"Usar para combinar pessoas",
"No names attached. Later they can help other people prepare.":"Sem nomes. Mais tarde, podem ajudar outras pessoas a se preparar.",
"People you blocked":"Pessoas que você bloqueou",
"They don't see your new cards or the new conversations you start, and they were never told.":"Não veem seus novos cartões nem as novas conversas que você começa, e nunca foram avisadas.",
"Reports you sent":"Denúncias que você enviou",
"A copy of the messages you chose, kept until the report is closed. The other people were never told.":"Uma cópia das mensagens que você escolheu, guardada até a denúncia ser encerrada. As outras pessoas nunca foram avisadas.",
"1 message":"1 mensagem",
"Unblock":"Desbloquear",
"Withdraw":"Retirar",
"Used only to tell you when someone accepts your card. Kept apart from everything else.":"Usado só para avisar quando alguém aceita o seu cartão. Fica separado de todo o resto.",
"Whoever runs the servers could technically reach what is stored. No page or tool of ours opens your conversations.":"Quem cuida dos servidores poderia, tecnicamente, chegar ao que está guardado. Nenhuma página ou ferramenta nossa abre as suas conversas.",
"What we won't tell you":"O que não vamos contar a você",
"Anyone can block or report someone. If that happens to you, we keep it from you, to protect them. A report includes a copy of the messages chosen, even if they are deleted later.":"Qualquer pessoa pode bloquear ou denunciar alguém. Se isso acontecer com você, não contamos, para proteger quem fez isso. Uma denúncia inclui uma cópia das mensagens escolhidas, mesmo que sejam apagadas depois."
};
/* Texts with a name or a number inside */
const UI_PT_RULES = [
[/^(.+) accepted your card\.?$/, m=>`${m[1]} aceitou o seu cartão`],
[/^(\d+) conversations$/, m=>`${m[1]} conversas`],
[/^(\d+) messages$/, m=>`${m[1]} mensagens`],
[/^(.+) are already talking about it\.$/, m=>`${m[1]} já estão conversando sobre isso.`],
[/^(.+) are talking about it\.$/, m=>`${m[1]} estão conversando sobre isso.`],
[/^(\S+) asks to join\.?$/, m=>`${m[1]} pede para entrar`],
[/^Let (\S+) in$/, m=>`Deixar ${m[1]} entrar`],
[/^You let (\S+) in\.$/, m=>`Você deixou ${m[1]} entrar.`],
[/^(\S+) let you in\. You see only what is written from now on\.$/, m=>`${m[1]} deixou você entrar. Você vê só o que for escrito a partir de agora.`],
[/^(\S+) let you in\.$/, m=>`${m[1]} deixou você entrar.`],
[/^(.+)\. Any one of you can accept\. They'll see only what is written from then on\.$/, m=>`${L(m[1])}. Qualquer um de vocês pode aceitar. Só verá o que for escrito a partir daí.`],
[/^(\S+) only sees that this is no longer available\.$/, m=>`${m[1]} só vê que isto não está mais disponível.`],
[/^Block (\S+)$/, m=>`Bloquear ${m[1]}`],
[/^You blocked (\S+)\. They don't know\.$/, m=>`Você bloqueou ${m[1]}, que não sabe disso.`],
[/^(\S+) won't see your new cards or the new conversations you start\. This conversation goes on, and they won't be told\.$/, m=>`${m[1]} não verá seus novos cartões nem as novas conversas que você começar. Esta conversa continua, e não haverá aviso.`],
[/^Unblock: (.+)$/, m=>`Desbloquear: ${m[1]}`],
[/^Withdraw: (.+)$/, m=>`Retirar: ${L(m[1])}`],
[/^See (.+)'s half$/, m=>`Ver a metade de ${m[1]}`],
[/^(.+)'s card$/, m=>`Cartão de ${m[1]}`],
[/^(.+) wants to (.+)$/, m=>`${m[1]} quer ${m[2]}`],
[/^Ideally: (.+)$/, m=>`De preferência: ${m[1].replace(/, or /g," ou ")}`],
[/^“(.+)” Can you start from there\?$/, m=>`“${L(m[1])}” Você pode partir daí?`],
[/^With (.+)\. (\d) of up to 4 people\.$/, m=>`Com ${m[1]}. ${m[2]} de até 4 pessoas.`],
[/^With (.+)$/, m=>`Com ${m[1]}`],
[/^(\S+) joined\.$/, m=>`${m[1]} entrou.`],
[/^Everyone agreed to keep this idea: “(.+)”$/, m=>`Todos concordaram em guardar esta ideia: “${m[1]}”`],
[/^You'd like to question what the card takes as given\. (.+) is open to that\.$/, m=>`Você quer questionar o que o cartão dá como certo. ${m[1]} aceita isso.`],
[/^Delete: (.+)$/, m=>`Apagar: ${L(m[1])}`],
[/^Writes in (\S+)\. You'll read it in (\S+)\.$/, m=>`Escreve em ${m[1]}. Você lê em ${m[2]}.`],
[/^Translated from (\S+)\.$/, m=>`Traduzido do ${m[1]}.`]
];
/* What the invented people say: English, then the same in Portuguese and Spanish */
const TALK = [
["Hello. Your question stayed with me. What made it come up for you now?","Olá. A sua pergunta ficou comigo. O que fez ela surgir agora?","Hola. Tu pregunta se quedó conmigo. ¿Qué hizo que surgiera ahora?"],
["Thank you for answering.","Obrigada por responder.","Gracias por responder."],
["What comes to mind when you read my question?","O que vem à sua cabeça quando você lê a minha pergunta?","¿Qué te viene a la mente cuando lees mi pregunta?"],
["I closed my shop at 48 and moved to a country where I didn't speak the language. For two years I was sure I'd been wrong.","Fechei minha loja aos 48 e me mudei para um país cuja língua eu não falava. Por dois anos tive certeza de que tinha errado.","Cerré mi tienda a los 48 y me mudé a un país cuyo idioma no hablaba. Durante dos años estuve segura de haberme equivocado."],
["I've studied how families talk for years. I still get it wrong at my own table, so I try not to lecture.","Estudo há anos como as famílias conversam. Ainda erro na minha própria mesa, então tento não dar lição.","Llevo años estudiando cómo hablan las familias. Todavía me equivoco en mi propia mesa, así que intento no dar lecciones."],
["I looked after my mother for six years. People told me I was strong. I was mostly tired, and that taught me more.","Cuidei da minha mãe por seis anos. Diziam que eu era forte. Na maior parte do tempo eu estava cansada, e isso me ensinou mais.","Cuidé de mi madre durante seis años. Me decían que era fuerte. Sobre todo estaba cansada, y eso me enseñó más."],
["I haven't lived this or studied it. I just can't stop asking people about it, and the answers never match.","Não vivi nem estudei isso. Só não consigo parar de perguntar às pessoas, e as respostas nunca coincidem.","No he vivido ni estudiado esto. Simplemente no puedo dejar de preguntar, y las respuestas nunca coinciden."],
["Let me say it back, and correct me if I'm wrong:","Deixa eu repetir, e me corrija se eu estiver errando:","Déjame repetirlo, y corrígeme si me equivoco:"],
["I hadn't looked at it from there.","Eu não tinha olhado por esse lado.","No lo había mirado desde ahí."],
["I don't fully agree, and I like that. For me it was the opposite: I only understood what I wanted after I stopped trying to be sure.","Não concordo totalmente, e gosto disso. Para mim foi o contrário: só entendi o que queria quando parei de tentar ter certeza.","No estoy del todo de acuerdo, y me gusta. Para mí fue al revés: solo entendí lo que quería cuando dejé de intentar estar segura."],
["What would have to be true for you to change your mind?","O que teria que ser verdade para você mudar de ideia?","¿Qué tendría que ser verdad para que cambiaras de opinión?"],
["That's a better question than the one we started with. I need to think about it.","Essa é uma pergunta melhor do que a que tínhamos no começo. Preciso pensar nela.","Esa es una pregunta mejor que la del principio. Necesito pensarla."],
["I'm still thinking about this one. I'm glad you answered.","Ainda estou pensando nisso. Que bom que você respondeu.","Todavía lo estoy pensando. Me alegra que hayas respondido."],
["Hello, both. I've read the card. I'll listen first, and come in when I have something to add.","Olá, vocês dois. Li o cartão. Vou ouvir primeiro e entro quando tiver algo a acrescentar.","Hola a los dos. He leído la tarjeta. Primero escucho, y entro cuando tenga algo que añadir."],
["Hello, everyone. I'm glad there was room for one more. Which part are you stuck on?","Olá, pessoal. Que bom que havia lugar para mais um. Em que parte vocês estão presos?","Hola a todos. Me alegra que hubiera sitio para uno más. ¿En qué parte están atascados?"],
["Hello. Thank you for letting me in. Where would you like to start?","Olá. Obrigada por me deixar entrar. Por onde você gostaria de começar?","Hola. Gracias por dejarme entrar. ¿Por dónde te gustaría empezar?"],
["Hello, and welcome. We were asking ourselves what we would tell a friend. What would you say?","Olá, e boas-vindas. Estávamos nos perguntando o que diríamos a um amigo. O que você diria?","Hola, y te damos la bienvenida. Nos preguntábamos qué le diríamos a un amigo. ¿Qué dirías tú?"],
["I'd like to join, if there is room. This question has been with me for a while.","Gostaria de entrar, se houver lugar. Essa pergunta me acompanha há um tempo.","Me gustaría unirme, si hay sitio. Esta pregunta me acompaña desde hace tiempo."]
];
/* A man and a woman don't write the same words in Portuguese or Spanish */
const HIS = { "Obrigada por":"Obrigado por", "estar segura":"estar seguro" };
function said(text, lang, he){
  const i = {en:0,pt:1,es:2}[lang];
  let out = text;
  if (i) for (const row of TALK) out = out.replace(row[0], () => row[i]);
  if (he) for (const k in HIS) out = out.replace(k, HIS[k]);
  return out;
}

const L = s => {
  if (S.lang !== "pt") return s;
  if (Object.hasOwn(UI_PT, s)) return UI_PT[s];
  for (const [re, f] of UI_PT_RULES){ const m = s.match(re); if (m) return f(m); }
  return s;
};
/* Every text the page draws passes through here. The English original is remembered, so the language can change at any time. */
const first = new WeakMap();
function localize(root){
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = root; n; n = w.nextNode()){
    if (n.nodeType === 3){
      if (n.parentElement && n.parentElement.closest("[data-raw],script,style")) continue;
      if (!first.has(n)) first.set(n, n.data);
      const o = first.get(n), k = o.trim().replace(/\s+/g, " "); if (!k) continue;
      const t = L(k), v = t === k ? o : o.match(/^\s*/)[0] + t + o.match(/\s*$/)[0];
      if (n.data !== v) n.data = v;
    } else if (n.nodeType === 1) for (const a of ["placeholder","aria-label"]){
      const cur = n.getAttribute(a); if (!cur || !cur.trim()) continue;
      const m = first.get(n) || {}; if (!(a in m)){ m[a] = cur; first.set(n, m); }
      n.setAttribute(a, L(m[a]));
    }
  }
}
function setLang(){
  document.documentElement.lang = S.lang; document.title = L("Lesche: start with a question");
  localize(document.body);
}
