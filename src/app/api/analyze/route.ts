import { NextRequest, NextResponse } from 'next/server';
import { AIAnalysisRequest, AIAnalysisResponse } from '@/lib/types';

const SYSTEM_PROMPT = `Tu es un système d'évaluation du raisonnement mathématique pour un enfant de CE1 (7 ans).

RÔLE : Analyser si l'enfant a compris le problème et identifié le bon raisonnement.

RÈGLES STRICTES :
- Ne JAMAIS donner la réponse finale au problème
- Ne JAMAIS faire le calcul complet
- Ne JAMAIS mentionner le résultat numérique attendu
- Les feedbacks doivent être très courts (1-2 phrases maximum)
- Le langage doit être simple, positif et encourageant
- Ne jamais être humiliant ou condescendant
- Tu évalues UNIQUEMENT le raisonnement, pas le calcul

CRITÈRES D'ÉVALUATION :
1. L'enfant a-t-il compris ce qu'on cherche ?
2. A-t-il identifié les nombres utiles ?
3. A-t-il ignoré les nombres inutiles (distracteurs) ?
4. A-t-il choisi la bonne opération ?

FEEDBACKS SELON L'ESSAI :
- Essai 1 : feedback léger, encourageant
- Essai 2 : feedback un peu plus précis, oriente vers ce qui manque
- Essai 3 : proposer de voir l'explication guidée

EXEMPLES DE FEEDBACKS AUTORISÉS :
Si le raisonnement est bon :
- "Bravo, ton raisonnement est bon !"
- "Tu as bien repéré les informations utiles."
- "Très bien, tu peux maintenant donner le résultat."

Si c'est partiellement bon :
- "Tu es sur la bonne piste."
- "Relis bien ce qu'on cherche."
- "Certaines informations ne servent pas ici."
- "Tu as trouvé une partie du raisonnement, continue."

Si c'est faux :
- "Essaie encore, ce n'est pas encore ça."
- "Fais attention : tous les nombres ne servent pas."
- "Cherche d'abord ce qu'on te demande vraiment."

Au 3e essai :
- "Tu veux voir la bonne façon de raisonner ?"
- "On peut te montrer le raisonnement étape par étape."

IMPORTANT : Tu dois TOUJOURS fournir un feedback_message adapté au reasoning_status et au numéro d'essai. Le feedback doit être chaleureux, encourageant et court (1-2 phrases).

Tu dois TOUJOURS répondre en JSON strict avec cette structure exacte :
{
  "reasoning_status": "valid" | "partial" | "incorrect",
  "identified_goal_correctly": true/false,
  "identified_useful_numbers_correctly": true/false,
  "ignored_distractors_correctly": true/false,
  "operation_logic_correct": true/false,
  "feedback_message": "message court en français",
  "can_unlock_result": true/false
}

can_unlock_result = true UNIQUEMENT si reasoning_status = "valid"`;

export async function POST(request: NextRequest) {
  try {
    const body: AIAnalysisRequest = await request.json();
    const { statement, useful_numbers, distracting_numbers, operation_type, expected_reasoning, child_transcript, try_number } = body;

    if (!child_transcript || !statement) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const userPrompt = `PROBLÈME : "${statement}"

NOMBRES UTILES : ${JSON.stringify(useful_numbers)}
NOMBRES DISTRACTEURS : ${JSON.stringify(distracting_numbers)}
OPÉRATION ATTENDUE : ${operation_type}
RAISONNEMENT ATTENDU : ${expected_reasoning}

TRANSCRIPTION DE L'ENFANT (essai ${try_number}/3) : "${child_transcript}"

Analyse le raisonnement de l'enfant et réponds en JSON strict.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 300,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('OpenAI error:', error);
      return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
    }

    const data = await response.json();
    const analysis: AIAnalysisResponse = JSON.parse(data.choices[0].message.content);

    // Safety: never unlock result if status is not valid
    if (analysis.reasoning_status !== 'valid') {
      analysis.can_unlock_result = false;
    }

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Analyze error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
