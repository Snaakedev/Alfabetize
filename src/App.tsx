import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Trophy, Star, Type, Sun, Moon, Home, BookOpen, Lock, Check,
  Target, Zap, GraduationCap, Users, User, Key, Volume2, ArrowRight,
  Edit, Shield
} from 'lucide-react';

import { supabase } from './lib/supabase';
import type { UserProgress } from './lib/supabase';

function useSupabaseAuth() {
  const [userId, setUserId] = useState<string | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUserId(session?.user?.id ?? null);
      setIsAuthReady(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
      setIsAuthReady(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  return { userId, isAuthReady };
}

const UNIDADES_MOCK = [
  { id: 'u01', title: 'As Vogais', color: 'bg-blue-600', lessons: [
    { id: 'l01', title: 'Lição 1: A', type: 'Leitura', points: 10 },
    { id: 'l02', title: 'Lição 2: E', type: 'Escrita', points: 15 },
    { id: 'l03', title: 'Lição 3: I', type: 'Escuta', points: 10 },
  ]},
  { id: 'u02', title: 'O Alfabeto', color: 'bg-red-600', lessons: [
    { id: 'l04', title: 'Lição 4: B e C', type: 'Leitura', points: 20 },
    { id: 'l05', title: 'Lição 5: D e F', type: 'Escrita', points: 20 },
    { id: 'l06', title: 'Lição 6: Revisão', type: 'Revisão', points: 25 },
  ]},
  { id: 'u03', title: 'Sílabas Simples', color: 'bg-green-600', lessons: [
    { id: 'l07', title: 'Lição 7: BA, BE', type: 'Leitura', points: 30 },
  ]},
];

const REWARDS_MOCK = [
  { id: 'r01', name: 'Aprendiz das Vogais', condition: 'Completar Lição 3', icon: Star },
  { id: 'r02', name: 'Mestre da Escrita', condition: 'Completar Lição 5', icon: Type },
  { id: 'r03', name: 'Foco Total', condition: 'Acumular 100 pontos', icon: Target },
  { id: 'r04', name: 'Progresso Rápido', condition: 'Completar Lição 6', icon: Zap },
  { id: 'r05', name: 'Concluiu a Unidade', condition: 'Completar Lição 7', icon: GraduationCap },
];

const getTitleByPoints = (points: number) => {
  if (points >= 250) return 'Leitor Fluente';
  if (points >= 150) return 'Leitor Nível 2';
  if (points >= 50) return 'Escritor Iniciante';
  return 'Aprendiz';
};

const Button = ({ children, onClick, className = '', disabled = false, type = 'button' }: any) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`w-full py-3 px-4 text-white font-bold rounded-lg transition duration-300 transform hover:scale-[1.02] ${
      disabled ? 'bg-gray-400 dark:bg-gray-600 cursor-not-allowed' : 'bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700 shadow-lg'
    } ${className}`}
  >
    {children}
  </button>
);

const Card = ({ children, className = '' }: any) => (
  <div className={`bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xl ${className}`}>
    {children}
  </div>
);

const LoadingSpinner = () => (
  <div className="flex justify-center items-center py-10">
    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
    <span className="ml-3 text-gray-600 dark:text-gray-400">Carregando dados...</span>
  </div>
);

const LoginScreen = ({ setScreen, userId }: any) => {
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (authData.user) {
      const { error: insertError } = await supabase
        .from('user_progress')
        .insert({
          user_id: authData.user.id,
          name: name.trim() || 'Aluno',
          points: 0,
          level: 1,
          completed_lessons: [],
          rewards: [],
        });

      if (insertError) {
        console.error('Error creating user progress:', insertError);
      }
    }

    setLoading(false);
  };

  const handleAnonymousLogin = async () => {
    setLoading(true);
    setError('');

    const { data, error } = await supabase.auth.signInAnonymously();

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      const { error: insertError } = await supabase
        .from('user_progress')
        .insert({
          user_id: data.user.id,
          name: 'Aluno Demo',
          points: 0,
          level: 1,
          completed_lessons: [],
          rewards: [],
        });

      if (insertError && insertError.code !== '23505') {
        console.error('Error creating user progress:', insertError);
      }
    }

    setLoading(false);
  };

  if (authMode === 'register') {
    return (
      <Card className="max-w-md mx-auto mt-20 text-center border-t-4 border-red-600">
        <h1 className="text-3xl font-extrabold text-gray-800 dark:text-white mb-2">Criar sua Conta</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8">Preencha seus dados para começar a aprender.</p>

        {error && (
          <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-400 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="relative">
            <User className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Seu Nome Completo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 pl-10 border border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded-lg focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>

          <div className="relative">
            <User className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 pl-10 border border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded-lg focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>

          <div className="relative">
            <Key className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="password"
              placeholder="Crie sua Senha (min. 6 caracteres)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 pl-10 border border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded-lg focus:ring-red-500 focus:border-red-500"
              minLength={6}
              required
            />
          </div>

          <Button type="submit" disabled={loading}>
            {loading ? 'Criando conta...' : 'Criar Conta e Começar'}
          </Button>
        </form>

        <button onClick={() => setAuthMode('login')} className="mt-4 text-sm text-blue-600 dark:text-blue-400 hover:underline">
          Já tem conta? Voltar para o Login
        </button>
      </Card>
    );
  }

  return (
    <Card className="max-w-md mx-auto mt-20 text-center border-t-4 border-blue-600">
      <h1 className="text-3xl font-extrabold text-gray-800 dark:text-white mb-2">Acesse sua conta</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">Entre com seu email ou faça login de demonstração.</p>

      {error && (
        <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-400 rounded-lg text-sm">
          {error}
        </div>
      )}

      <Button
        onClick={handleAnonymousLogin}
        disabled={loading}
        className="mb-6 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800"
      >
        <span className="font-extrabold">{loading ? 'Entrando...' : 'Entrar como Demo (gov.br)'}</span>
      </Button>

      <div className="flex items-center justify-center space-x-2 mb-6">
        <div className="h-px w-full bg-gray-300 dark:bg-gray-600"></div>
        <span className="text-gray-500 dark:text-gray-400 text-sm font-semibold">ou</span>
        <div className="h-px w-full bg-gray-300 dark:bg-gray-600"></div>
      </div>

      <form onSubmit={handleLogin} className="space-y-4">
        <div className="relative">
          <User className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 pl-10 border border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded-lg focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        <div className="relative">
          <Key className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="password"
            placeholder="Senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 pl-10 border border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded-lg focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        <Button type="submit" disabled={loading}>
          {loading ? 'Entrando...' : 'Entrar com Email'}
        </Button>
      </form>

      <div className="mt-4 flex justify-between text-sm">
        <button className="text-red-500 hover:underline">
          Esqueceu sua senha?
        </button>
        <button onClick={() => setAuthMode('register')} className="text-blue-600 dark:text-blue-400 hover:underline font-semibold">
          Criar Conta
        </button>
      </div>

      <p className="mt-6 text-xs text-gray-400">
        Sistema de autenticação com Supabase.
      </p>
    </Card>
  );
};

const RewardsPanel = ({ userProgress }: any) => (
  <Card className="col-span-1 border-t-4 border-yellow-500">
    <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center">
      <Trophy className="w-5 h-5 mr-2 text-yellow-500" /> Minhas Conquistas
    </h2>
    <div className="flex justify-between items-center mb-4 border-b dark:border-gray-700 pb-4">
      <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">Título:</p>
      <span className="text-xl font-extrabold text-red-500">{getTitleByPoints(userProgress.points)}</span>
    </div>
    <div className="flex justify-between items-center mb-4">
      <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">Pontos:</p>
      <span className="text-xl font-extrabold text-blue-600">{userProgress.points}</span>
    </div>

    <h3 className="text-base font-bold text-gray-700 dark:text-gray-200 mt-6 mb-3 border-b dark:border-gray-700 pb-1">Badges</h3>
    <div className="space-y-3">
      {REWARDS_MOCK.map(reward => {
        const IconComponent = reward.icon;
        const isEarned = userProgress.rewards.includes(reward.id);
        return (
          <div
            key={reward.id}
            className={`flex items-center p-3 rounded-lg transition duration-300 ${
              isEarned ? 'bg-yellow-50 dark:bg-yellow-900/30 border-l-4 border-yellow-500' : 'bg-gray-50 dark:bg-gray-700 opacity-60'
            }`}
          >
            <IconComponent className={`w-5 h-5 mr-3 ${isEarned ? 'text-yellow-600' : 'text-gray-400'}`} />
            <div className='flex-grow'>
              <p className={`font-semibold ${isEarned ? 'text-gray-800 dark:text-white' : 'text-gray-400 dark:text-gray-500'}`}>
                {reward.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{reward.condition}</p>
            </div>
            {isEarned && (
              <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
            )}
          </div>
        );
      })}
    </div>
  </Card>
);

const RecommendedTrack = ({ userProgress }: any) => {
  const points = userProgress.points;
  const completed = userProgress.completed_lessons.length;
  let recommendation = {
    title: 'Introdução',
    description: 'Comece pelas primeiras lições para entender o básico das vogais.',
    icon: Home,
    color: 'text-blue-500',
  };

  if (completed >= 7) {
    recommendation = {
      title: 'Prática de Revisão',
      description: 'Você está no nível avançado! Revise o alfabeto e foque em sílabas complexas.',
      icon: GraduationCap,
      color: 'text-green-500',
    };
  } else if (points > 50 && completed < 5) {
     recommendation = {
      title: 'Foco em Escrita',
      description: 'Identificamos necessidade de prática nas lições de escrita. Continue Lição 2 e 5.',
      icon: Type,
      color: 'text-red-500',
    };
  } else if (completed >= 3) {
    recommendation = {
      title: 'Avançar para Unidade 2',
      description: 'Você dominou as vogais! É hora de começar o alfabeto e as consoantes.',
      icon: Zap,
      color: 'text-yellow-500',
    };
  }

  return (
    <Card className="col-span-3 lg:col-span-2 border-t-4 border-red-500">
      <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-3 flex items-center">
        <Shield className="w-5 h-5 mr-2 text-red-500" /> Trilha de Aprendizado Recomendada
      </h3>
      <div className="flex items-center space-x-4 p-4 border dark:border-gray-700 rounded-lg bg-red-50 dark:bg-red-900/30">
        <recommendation.icon className={`w-10 h-10 flex-shrink-0 ${recommendation.color}`} />
        <div className="flex-grow">
          <p className="font-extrabold text-lg text-red-700 dark:text-red-400">{recommendation.title}</p>
          <p className="text-gray-600 dark:text-gray-300 text-sm">{recommendation.description}</p>
        </div>
        <ArrowRight className={`w-5 h-5 ${recommendation.color}`} />
      </div>
      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
        *Recomendação baseada no sistema de feedback inteligente (erros, acertos e progresso).
      </p>
    </Card>
  );
};

const HomeScreen = ({ userProgress, selectLesson, userId }: any) => {
  const LessonsCompleted = useMemo(() => userProgress.completed_lessons.length, [userProgress]);

  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(userProgress.name);

  const handleNameSave = async () => {
    if (tempName.trim() === '' || tempName.trim() === userProgress.name) {
      setIsEditingName(false);
      setTempName(userProgress.name);
      return;
    }
    if (!userId) return;

    const { error } = await supabase
      .from('user_progress')
      .update({ name: tempName.trim() })
      .eq('user_id', userId);

    if (error) {
      console.error('Error updating name:', error);
    } else {
      setIsEditingName(false);
    }
  };

  const LessonItem = ({ lesson, unitColor }: any) => {
    const isCompleted = userProgress.completed_lessons.includes(lesson.id);
    const isLocked = !isCompleted && LessonsCompleted < (parseInt(lesson.id.slice(1)) - 1);

    const handleClick = () => {
      if (!isLocked) {
        selectLesson(lesson);
      }
    };

    return (
      <div
        onClick={handleClick}
        className={`flex items-center p-4 rounded-lg cursor-pointer transition duration-300 ${
          isCompleted
            ? 'bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/50'
            : isLocked
              ? 'bg-gray-100 dark:bg-gray-700 opacity-60 cursor-not-allowed'
              : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
        }`}
      >
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg mr-4 ${unitColor}`}
          title={lesson.type}
        >
          <BookOpen className="w-5 h-5" />
        </div>
        <div className='flex-grow'>
          <p className="font-semibold text-gray-800 dark:text-white">{lesson.title}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Pontuação: {lesson.points} pts</p>
        </div>
        <div className="ml-auto">
          {isCompleted && (
            <Check className="w-6 h-6 text-green-600 dark:text-green-400" title="Completo" />
          )}
          {isLocked && (
            <Lock className="w-6 h-6 text-gray-400" title="Bloqueado" />
          )}
          {!isCompleted && !isLocked && (
            <span className="text-red-500 dark:text-red-400 text-xl font-bold" title="Iniciar">
              ▶
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="p-8">
      <div className="grid grid-cols-3 gap-8">

        <RewardsPanel userProgress={userProgress} />

        <Card className="col-span-2 border-t-4 border-blue-600">

          <div className="flex justify-between items-center mb-3">
            {!isEditingName ? (
              <h2 className="text-2xl font-extrabold text-gray-800 dark:text-white">
                Bem-vindo(a), <span className="text-blue-600 dark:text-blue-400">{userProgress.name}</span>
              </h2>
            ) : (
              <div className="flex-grow flex space-x-2">
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded-lg focus:ring-blue-500 focus:border-blue-500 text-2xl font-extrabold"
                />
                <button
                  onClick={handleNameSave}
                  className="p-2 bg-green-500 hover:bg-green-600 text-white rounded-lg"
                  title="Salvar Nome"
                >
                  <Check className="w-5 h-5" />
                </button>
              </div>
            )}

            {!isEditingName && (
              <button
                onClick={() => {
                  setIsEditingName(true);
                  setTempName(userProgress.name);
                }}
                className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                title="Editar Nome"
              >
                <Edit className="w-5 h-5" />
              </button>
            )}
          </div>

          <p className="text-lg text-gray-600 dark:text-gray-300 mb-6 border-b dark:border-gray-700 pb-4">
            Acompanhe suas Lições ({LessonsCompleted} completadas)
          </p>

          <RecommendedTrack userProgress={userProgress} />

          <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-4 mt-8">Módulos do Curso</h3>

          <div className="space-y-6">
            {UNIDADES_MOCK.map((unit) => (
              <details
                key={unit.id}
                open={unit.id === 'u01'}
                className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg shadow-inner"
              >
                <summary className={`font-extrabold text-lg cursor-pointer flex items-center ${unit.color.replace('bg-', 'text-')}`}>
                  {unit.title}
                </summary>
                <div className="mt-4 space-y-3 pl-4 border-l ml-3 dark:border-gray-600">
                  {unit.lessons.map((lesson) => (
                    <LessonItem key={lesson.id} lesson={lesson} unitColor={unit.color} />
                  ))}
                </div>
              </details>
            ))}
          </div>
        </Card>
      </div>
      <p className="mt-8 text-xs text-gray-400 dark:text-gray-500 text-center">
        ID do Usuário: {userId}
      </p>
    </div>
  );
};

const LessonScreen = ({ lesson, goBack, userProgress, userId }: any) => {
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const isCompleted = userProgress.completed_lessons.includes(lesson.id);

  const correctWord = useMemo(() => {
    if (lesson.id === 'l01') return 'ABACAXI';
    if (lesson.id === 'l02') return 'ESCOLA';
    if (lesson.id === 'l03') return 'INDIO';
    if (lesson.id === 'l04') return 'BONECA';
    if (lesson.id === 'l05') return 'FOCA';
    if (lesson.id === 'l06') return 'CASA';
    if (lesson.id === 'l07') return 'BALA';
    return 'demo';
  }, [lesson]);

  const activityPrompt = useMemo(() => {
    if (lesson.id === 'l01') return 'Qual vogal completa: A _ _ C A X I';
    if (lesson.id === 'l02') return 'Escreva uma palavra que comece com E: (ESCOLA)';
    if (lesson.id === 'l03') return 'Ouça o áudio (simulado) e escreva a palavra: (ÍNDIO)';
    if (lesson.id === 'l04') return 'O que está faltando: B O _ _ C A';
    if (lesson.id === 'l05') return 'Escreva uma palavra que comece com F: (FOCA)';
    if (lesson.id === 'l06') return 'Reescreva a palavra: CASA';
    if (lesson.id === 'l07') return 'Qual sílaba completa: B A _ _ A';
    return 'Atividade de demonstração.';
  }, [lesson]);

  const handleAudio = () => {
    console.log(`[ÁUDIO SIMULADO] Reproduzindo: "${activityPrompt}" e resposta esperada: "${correctWord}"`);
    setFeedback({ type: 'info', message: 'Áudio da atividade reproduzido! Ouça atentamente.' });
  };

  const saveProgress = useCallback(async (isCorrect: boolean) => {
    if (!userId) return;

    const newPoints = isCorrect ? userProgress.points + lesson.points : userProgress.points;
    const newCompletedLessons = isCorrect && !userProgress.completed_lessons.includes(lesson.id)
      ? [...userProgress.completed_lessons, lesson.id]
      : userProgress.completed_lessons;

    const rewardsToAward = [];
    if (isCorrect) {
      if (!userProgress.rewards.includes('r01') && newCompletedLessons.includes('l03')) { rewardsToAward.push('r01'); }
      if (!userProgress.rewards.includes('r02') && newCompletedLessons.includes('l05')) { rewardsToAward.push('r02'); }
      if (!userProgress.rewards.includes('r03') && newPoints >= 100) { rewardsToAward.push('r03'); }
      if (!userProgress.rewards.includes('r04') && newCompletedLessons.includes('l06')) { rewardsToAward.push('r04'); }
      if (!userProgress.rewards.includes('r05') && newCompletedLessons.includes('l07')) { rewardsToAward.push('r05'); }
    }

    const allRewards = [...new Set([...userProgress.rewards, ...rewardsToAward])];

    const { error } = await supabase
      .from('user_progress')
      .update({
        points: newPoints,
        completed_lessons: newCompletedLessons,
        level: Math.max(userProgress.level, Math.floor(newPoints / 50) + 1),
        rewards: allRewards,
      })
      .eq('user_id', userId);

    if (error) {
      console.error('Error saving progress:', error);
    }
  }, [userId, userProgress, lesson.id, lesson.points]);

  const handleCorrection = useCallback(async () => {
    if (isCompleted || isProcessing) return;
    if (answer.toUpperCase().trim() === '') {
        setFeedback({ type: 'error', message: 'Por favor, digite sua resposta.' });
        return;
    }

    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    const userAnswer = answer.toUpperCase().trim();
    const isCorrect = userAnswer === correctWord;

    if (isCorrect) {
      setFeedback({ type: 'success', message: `Parabéns! "${userAnswer}" está correto. Você ganhou ${lesson.points} pontos!` });
      await saveProgress(true);
    } else {
      let smartTip = 'Tente novamente! Revise o som das letras.';

      if (lesson.id === 'l01' && (userAnswer.includes('B') || userAnswer.includes('R'))) {
        smartTip = 'Percebi que você trocou o som da vogal "A" por consoantes. Conecte com o som aberto: A.';
      } else if (lesson.id === 'l02' && userAnswer.startsWith('A')) {
        smartTip = 'Esta palavra começa com o som da vogal "E". Tente repetir: E-S-C-O-L-A.';
      } else if (lesson.id === 'l05' && !userAnswer.includes('FO')) {
        smartTip = 'Identificamos dificuldade na sílaba inicial F O (FÓ). Tente reforçar esse som antes de continuar.';
      } else if (lesson.id === 'l07' && userAnswer.length > 2) {
        smartTip = 'Você está bem na primeira sílaba! Revise as sílabas que aprendeu para completar a palavra.';
      }

      setFeedback({
        type: 'error',
        message: `Ops! Resposta incorreta. Dica Inteligente: ${smartTip}`
      });
    }

    setIsProcessing(false);
  }, [answer, correctWord, isCompleted, isProcessing, lesson.points, saveProgress, lesson.id]);

  return (
    <Card className="max-w-3xl mx-auto mt-10 border-t-4 border-red-500">
      <h1 className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 mb-2">{lesson.title}</h1>
      <h2 className="text-xl text-gray-600 dark:text-gray-300 mb-8">{lesson.type} - {lesson.points} Pontos</h2>

      <div className="bg-gray-100 dark:bg-gray-700 p-6 rounded-lg border-l-4 border-red-500 mb-8">
        <p className="text-lg font-medium text-gray-700 dark:text-gray-200">{activityPrompt}</p>

        <button
          onClick={handleAudio}
          className="mt-4 flex items-center text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition"
        >
          <Volume2 className="w-4 h-4 mr-2" /> Ouvir Atividade
        </button>
      </div>

      {feedback?.type === 'info' && (
        <div className="p-4 rounded-lg mb-6 font-semibold bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400 border border-blue-400 dark:border-blue-700">
          {feedback.message}
        </div>
      )}

      <div className="mb-6">
        <input
          type="text"
          placeholder="Digite sua resposta aqui"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={isCompleted || isProcessing}
          className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-lg"
        />
      </div>

      {feedback && feedback.type !== 'info' && (
        <div
          className={`p-4 rounded-lg mb-6 font-semibold ${
            feedback.type === 'success'
              ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400 border border-green-400 dark:border-green-700'
              : 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-400 border border-red-400 dark:border-red-700'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="flex space-x-4">
        <button
          onClick={goBack}
          className="w-1/3 py-3 px-4 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-bold rounded-lg transition duration-300 hover:bg-gray-300 dark:hover:bg-gray-600"
        >
          Voltar
        </button>
        <Button
          onClick={handleCorrection}
          disabled={isCompleted || isProcessing}
          className="w-2/3"
        >
          {isProcessing ? 'Processando Correção...' : isCompleted ? 'Completo (✓)' : 'Enviar Resposta'}
        </Button>
      </div>
    </Card>
  );
};

const App = () => {
  const { userId, isAuthReady } = useSupabaseAuth();
  const [currentScreen, setCurrentScreen] = useState('login');
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [userProgress, setUserProgress] = useState<any>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const selectLesson = (lesson: any) => {
    setSelectedLesson(lesson);
    setCurrentScreen('lesson');
  };

  const goHome = () => {
    setSelectedLesson(null);
    setCurrentScreen('home');
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setCurrentScreen('login');
    setUserProgress(null);
  };

  useEffect(() => {
    if (!userId || !isAuthReady) return;

    const initializeUser = async () => {
      const { data: existing } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (!existing) {
        await supabase
          .from('user_progress')
          .insert({
            user_id: userId,
            name: 'Aluno Demo',
            points: 0,
            level: 1,
            completed_lessons: [],
            rewards: [],
          });
      }
    };

    initializeUser();

    const channel = supabase
      .channel('user_progress_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_progress',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.new) {
            setUserProgress({
              name: (payload.new as any).name,
              points: (payload.new as any).points || 0,
              level: (payload.new as any).level || 1,
              completed_lessons: (payload.new as any).completed_lessons || [],
              rewards: (payload.new as any).rewards || [],
            });

            setCurrentScreen(prevScreen => {
              if (prevScreen === 'login') {
                return 'home';
              }
              return prevScreen;
            });
          }
        }
      )
      .subscribe();

    supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setUserProgress({
            name: data.name,
            points: data.points || 0,
            level: data.level || 1,
            completed_lessons: data.completed_lessons || [],
            rewards: data.rewards || [],
          });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, isAuthReady]);

  const renderScreen = () => {
    if (!isAuthReady) {
      return <LoadingSpinner />;
    }

    if (currentScreen === 'login') {
      if (userId && !userProgress) {
        return <LoadingSpinner />;
      }
      return <LoginScreen setScreen={setCurrentScreen} userId={userId} />;
    }

    if (!userProgress) {
        return <LoadingSpinner />;
    }

    if (currentScreen === 'home') {
      return (
        <HomeScreen
          userProgress={userProgress}
          selectLesson={selectLesson}
          userId={userId}
        />
      );
    }

    if (currentScreen === 'lesson' && selectedLesson) {
      return (
        <LessonScreen
          lesson={selectedLesson}
          goBack={goHome}
          userProgress={userProgress}
          userId={userId}
        />
      );
    }

    return <div className="text-center mt-20 text-red-500">Erro: Tela ou lição não encontrada.</div>;
  };

  return (
    <div className={`min-h-screen font-sans ${isDarkMode ? 'dark bg-gray-900' : 'bg-gray-100'}`}>
      <div className="bg-blue-800 dark:bg-blue-950 text-white text-sm py-2 px-6 shadow-xl">
        <div className="container mx-auto flex justify-between items-center">
          <p className="font-semibold">gov.br</p>
          <div className="flex items-center space-x-4">
            <button className="hover:underline">Acessibilidade</button>
            <button className="hover:underline">Órgãos do Governo</button>
          </div>
        </div>
      </div>

      <header className="bg-white dark:bg-gray-800 shadow-lg p-4">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center">
            <h1 className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mr-4">AppAlfabetiza</h1>
            <span className="text-gray-500 dark:text-gray-400 text-sm border-l pl-4 hidden sm:block">Ministério da Educação - Demo</span>
          </div>
          <div className="flex items-center space-x-4">
            <nav className="space-x-4 text-gray-600 dark:text-gray-300 hidden md:flex">
              <button onClick={() => setCurrentScreen('home')} className="hover:text-red-500 dark:hover:text-red-400 transition flex items-center font-semibold">
                <Home className="w-4 h-4 mr-1" /> Início
              </button>
              <button className="hover:text-red-500 dark:hover:text-red-400 transition flex items-center font-semibold">
                <Users className="w-4 h-4 mr-1" /> Comunidade
              </button>
            </nav>
            <button
              onClick={() => setIsDarkMode(prev => !prev)}
              className="p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              title={isDarkMode ? 'Modo Claro' : 'Modo Escuro'}
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            {userId && (
              <button onClick={handleSignOut} className="bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold transition duration-200 shadow-md">
                Sair
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="container mx-auto pb-10">
        {renderScreen()}
      </main>
    </div>
  );
};

export default App;
