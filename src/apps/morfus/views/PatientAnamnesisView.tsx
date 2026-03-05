
import React, { useState } from 'react';
import { AnamnesisData } from '../types';
import nexusLogo from '../../../assets/nexus-logo.png';
import { ChevronRight, ChevronLeft, Upload, Check, Camera, Save, Heart, Brain, Baby, Smile, Shield, Lock, Eye, FileText } from 'lucide-react';
import { useToast } from '../components/ToastProvider';

export const PatientAnamnesisView: React.FC = () => {
    const [currentStep, setCurrentStep] = useState(0);
    const [completed, setCompleted] = useState(false);
    const [lgpdConsent, setLgpdConsent] = useState(false);
    const { showToast } = useToast();

    const [formData, setFormData] = useState<AnamnesisData>({
        personal: {
            name: '', birthDate: '', civilState: '', address: '', phone: '',
            email: '', profession: '', complaint: '', rg: '', cpf: ''
        },
        phase1: {
            maritalDetails: '', children: '', partnerRelationship: '', homeEnvironment: '',
            workEnvironment: '', belonging: {
                family: false, familyReason: '', social: false, socialReason: '',
                religious: false, religiousReason: ''
            },
            frustrations: {},
            sexuality: { firstTime: '', currentSatisfaction: '', importance: '', problems: '' },
            healthAndHabits: {
                traumas: '', phobias: '', fears: '', drugs: '', headaches: '', insomnia: '',
                suicidalThoughts: '', alcohol: '', smoking: false, pregnancy: '', stressLevel: '',
                medication: '', previousTherapy: ''
            },
            social: { friendsCount: '', hobbies: '', externalBelief: '' },
            happiness: '', desiredChanges: '', lifeDefinition: ''
        },
        phase2: {
            selfThoughts: '', appearanceThoughts: '', professionalThoughts: '',
            emotionalThoughts: '', sexualThoughts: '', pastThoughts: '', futureThoughts: '', selfVision: ''
        },
        phase3: {
            raisedByParents: true, fatherDistancing: '', motherDistancing: '', parentsAggression: '',
            parentsSubstanceAbuse: false, parentsRelationshipQuality: '', parentsPatternsRepetition: '',
            parentsPatternsAvoidance: '', relationshipBelief: '', forcedActivities: '',
            childhoodHurts: '', familyLosses: '', pastSadness: '', childhoodFears: '', adolescence: '',
            familyPhilosophy: { success: '', money: '', love: '', sex: '' },
            goodChildConcept: '', loveCondition: '', siblings: '', introversion: '',
            schoolRelationships: '', strikingEvent: ''
        },
        phase4: {
            currentFears: '', selfConcept: '', firstRelationship: '', lifeRole: '',
            secondaryGain: '', guilt: '', anger: '', pressures: '', inferiority: '', audacity: '',
            emotionalMap: {}
        },
        photos: [],
        submittedAt: 0
    });

    const handleInputChange = (section: keyof AnamnesisData, field: string, value: any, nestedField?: string) => {
        setFormData(prev => {
            // @ts-ignore
            const sectionData = { ...prev[section] };
            if (nestedField) {
                // @ts-ignore
                sectionData[field] = { ...sectionData[field], [nestedField]: value };
            } else {
                // @ts-ignore
                sectionData[field] = value;
            }
            return { ...prev, [section]: sectionData };
        });
    };

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                if (ev.target?.result) {
                    setFormData(prev => ({
                        ...prev,
                        photos: [...prev.photos, ev.target!.result as string]
                    }));
                }
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const submitForm = () => {
        const record = {
            id: crypto.randomUUID(),
            name: formData.personal.name || "Paciente Remoto",
            date: new Date().toLocaleDateString(),
            status: 'submitted',
            anamnesis: { ...formData, submittedAt: Date.now() },
            data: {
                patientName: formData.personal.name,
                trgResult: null,
                bodyResult: null,
                bodyImages: formData.photos
            }
        };

        const stored = localStorage.getItem('biotraits_patients');
        const patients = stored ? JSON.parse(stored) : [];
        localStorage.setItem('biotraits_patients', JSON.stringify([record, ...patients]));
        setCompleted(true);
        showToast("Anamnese enviada com sucesso!", "success");
    };

    const STEPS = [
        { title: "Bem-vindo", icon: Heart, component: <WelcomeStep lgpdConsent={lgpdConsent} setLgpdConsent={setLgpdConsent} /> },
        { title: "Dados Pessoais", icon: Heart, component: <StepPersonal data={formData.personal} onChange={(f, v) => handleInputChange('personal', f, v)} /> },
        { title: "Fase 1: Infância", icon: Baby, component: <StepPhase3 data={formData.phase3} onChange={(f, v, n) => handleInputChange('phase3', f, v, n)} /> },
        { title: "Fase 2: Mental", icon: Brain, component: <StepPhase2 data={formData.phase2} onChange={(f, v) => handleInputChange('phase2', f, v)} /> },
        { title: "Fase 3: Vida Atual", icon: Heart, component: <StepPhase1 data={formData.phase1} onChange={(f, v, n) => handleInputChange('phase1', f, v, n)} /> },
        { title: "Fase 4: Emocional", icon: Smile, component: <StepPhase4 data={formData.phase4} onChange={(f, v, n) => handleInputChange('phase4', f, v, n)} /> },
        { title: "Fotos", icon: Camera, component: <StepPhotos photos={formData.photos} onUpload={handlePhotoUpload} onRemove={(idx) => setFormData(prev => ({ ...prev, photos: prev.photos.filter((_, i) => i !== idx) }))} /> },
    ];

    if (completed) {
        return (
            <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-center p-6">
                <div className="w-24 h-24 bg-teal-500/20 rounded-full flex items-center justify-center mb-6 animate-bounce">
                    <Check className="w-12 h-12 text-teal-400" />
                </div>
                <h1 className="text-3xl font-bold text-white mb-2">Dados Enviados com Sucesso!</h1>
                <p className="text-slate-400 max-w-md">Obrigado por completar sua anamnese. Seus dados já estão disponíveis para avaliação do seu terapeuta.</p>
                <button onClick={() => window.location.reload()} className="mt-8 text-teal-500 hover:text-teal-400 font-bold">Voltar ao Início</button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans pb-24">
            <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-50">
                <div className="max-w-3xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img src={nexusLogo} alt="PRISMA" className="h-8 w-8 object-contain" />
                        <span className="font-bold text-white tracking-wide">Anamnese TRG</span>
                    </div>
                    <div className="text-xs font-bold text-slate-500">
                        Passo {currentStep + 1} de {STEPS.length}
                    </div>
                </div>
                <div className="h-1 bg-slate-800 mt-4 max-w-3xl mx-auto rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-teal-500 to-cyan-500 transition-all duration-300"
                        style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
                    />
                </div>
            </header>

            <main className="max-w-3xl mx-auto p-6">
                <div className="animate-fade-in">
                    {STEPS[currentStep].component}
                </div>
            </main>

            <footer className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 p-4">
                <div className="max-w-3xl mx-auto flex justify-between">
                    <button
                        onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
                        disabled={currentStep === 0}
                        className="px-6 py-2 rounded-lg text-slate-400 font-bold hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <ChevronLeft className="w-5 h-5" /> Voltar
                    </button>

                    {currentStep === STEPS.length - 1 ? (
                        <button
                            onClick={submitForm}
                            className="px-8 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold flex items-center gap-2 shadow-lg shadow-teal-900/40"
                        >
                            <Save className="w-5 h-5" /> Enviar Anamnese
                        </button>
                    ) : (
                        <button
                            onClick={() => setCurrentStep(prev => Math.min(STEPS.length - 1, prev + 1))}
                            disabled={currentStep === 0 && !lgpdConsent}
                            className={`px-8 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg transition-all ${currentStep === 0 && !lgpdConsent
                                ? "bg-slate-700 text-slate-500 cursor-not-allowed"
                                : "bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-900/40"
                                }`}
                        >
                            Próximo <ChevronRight className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </footer>
        </div>
    );
};

// --- SUB-COMPONENTS ---

const Input = ({ label, value, onChange, type = "text", placeholder = "", required = false }: any) => (
    <div className="mb-4">
        <label className="block text-sm font-bold text-slate-400 mb-1">
            {label} {required && <span className="text-rose-500">*</span>}
        </label>
        <input
            type={type}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-all"
        />
    </div>
);

const TextArea = ({ label, value, onChange, rows = 3, placeholder = "", helper = "" }: any) => (
    <div className="mb-4">
        <label className="block text-sm font-bold text-slate-400 mb-1">{label}</label>
        {helper && <p className="text-xs text-slate-500 mb-2">{helper}</p>}
        <textarea
            rows={rows}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-all resize-none"
        />
    </div>
);

const RadioGroup = ({ label, options, value, onChange, helper = "" }: any) => (
    <div className="mb-6">
        <label className="block text-sm font-bold text-slate-400 mb-2">{label}</label>
        {helper && <p className="text-xs text-slate-500 mb-2">{helper}</p>}
        <div className="flex flex-wrap gap-2">
            {options.map((opt: string) => (
                <button
                    key={opt}
                    type="button"
                    onClick={() => onChange(opt)}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${value === opt
                        ? 'bg-cyan-600 border-cyan-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'
                        }`}
                >
                    {opt}
                </button>
            ))}
        </div>
    </div>
);

const YesNoQuestion = ({ label, value, onChange, helper = "" }: any) => (
    <RadioGroup label={label} options={['Sim', 'Não']} value={value} onChange={onChange} helper={helper} />
);

const SectionTitle = ({ children, emoji = "" }: any) => (
    <h2 className="text-xl font-bold text-white mb-6 border-b border-slate-800 pb-2 flex items-center gap-2">
        {emoji && <span>{emoji}</span>} {children}
    </h2>
);

const SubSection = ({ title, children }: any) => (
    <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-800 mb-6">
        <h3 className="text-md font-bold text-cyan-400 mb-4">{title}</h3>
        {children}
    </div>
);

// --- STEPS ---

const WelcomeStep = ({ lgpdConsent, setLgpdConsent }: { lgpdConsent: boolean; setLgpdConsent: (v: boolean) => void }) => (
    <div className="py-8">
        <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-4">Bem-vindo(a) à sua Anamnese</h2>
            <p className="text-slate-400 leading-relaxed max-w-lg mx-auto">
                Este formulário foi criado para que seu terapeuta possa entender melhor sua história e suas necessidades.
                Preencha com calma e sinceridade.
            </p>
        </div>

        {/* LGPD Consent Box */}
        <div className="bg-slate-900/80 backdrop-blur border border-slate-700 rounded-2xl p-6 max-w-2xl mx-auto mb-8">
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-cyan-400" />
                </div>
                <h2 className="text-lg font-bold text-white">Proteção de Dados (LGPD)</h2>
            </div>

            <div className="space-y-4 text-sm text-slate-300 mb-6">
                <p>
                    Em conformidade com a <strong className="text-white">Lei Geral de Proteção de Dados (Lei nº 13.709/2018)</strong>,
                    solicitamos seu consentimento para a coleta e tratamento das informações fornecidas neste formulário.
                </p>

                <div className="bg-slate-800/50 rounded-xl p-4 space-y-3">
                    <div className="flex items-start gap-3">
                        <Lock className="w-4 h-4 text-teal-400 mt-0.5 flex-shrink-0" />
                        <p><strong className="text-teal-400">Dados Sensíveis:</strong> As informações de saúde coletadas são consideradas dados sensíveis pela LGPD e receberão proteção especial.</p>
                    </div>
                    <div className="flex items-start gap-3">
                        <Eye className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                        <p><strong className="text-cyan-400">Finalidade:</strong> Seus dados serão utilizados exclusivamente para análise terapêutica e acompanhamento do seu tratamento pelo profissional de saúde responsável.</p>
                    </div>
                    <div className="flex items-start gap-3">
                        <FileText className="w-4 h-4 text-teal-400 mt-0.5 flex-shrink-0" />
                        <p><strong className="text-teal-400">Seus Direitos:</strong> Você pode a qualquer momento solicitar acesso, correção ou exclusão dos seus dados pessoais junto ao seu terapeuta.</p>
                    </div>
                </div>

                <p className="text-slate-400">
                    Os dados serão armazenados de forma segura e <strong className="text-white">não serão compartilhados com terceiros</strong> sem seu consentimento expresso,
                    exceto nas hipóteses previstas em lei.
                </p>
            </div>


            {/* Consent Checkbox */}
            <label className={`flex items-start gap-3 cursor-pointer group p-4 rounded-xl border-2 transition-all duration-200 ${lgpdConsent
                ? "border-teal-500 bg-teal-500/10"
                : "border-slate-700 hover:border-slate-600 bg-slate-800/30"
                }`}>
                <input
                    type="checkbox"
                    checked={lgpdConsent}
                    onChange={(e) => setLgpdConsent(e.target.checked)}
                    className="sr-only"
                />
                <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${lgpdConsent
                    ? "bg-teal-500 border-teal-500"
                    : "border-slate-600 group-hover:border-slate-500"
                    }`}>
                    {lgpdConsent && <Check className="w-4 h-4 text-white" />}
                </div>
                <span className="text-sm leading-relaxed">
                    <strong className="text-white">Li e concordo</strong> com a coleta e tratamento dos meus dados pessoais e sensíveis
                    para fins de acompanhamento terapêutico, conforme descrito acima e em conformidade com a LGPD.
                </span>
            </label>
        </div>

        {/* Instructions */}
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 max-w-md mx-auto">
            <h3 className="font-bold text-cyan-400 mb-4">📋 O que você vai precisar:</h3>
            <ul className="space-y-3 text-sm text-slate-300">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-teal-500" /> Tempo disponível (cerca de 20-30 minutos)</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-teal-500" /> Fotos de corpo inteiro (Frente, Costas, Perfil)</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-teal-500" /> Ambiente tranquilo e privado</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-teal-500" /> Disposição para refletir sobre sua história</li>
            </ul>
        </div>

        {!lgpdConsent && (
            <div className="mt-6 text-center">
                <p className="text-amber-400 text-sm flex items-center justify-center gap-2">
                    <Shield className="w-4 h-4" />
                    Você precisa aceitar os termos acima para continuar
                </p>
            </div>
        )}
    </div>
);

const StepPersonal = ({ data, onChange }: any) => (
    <div>
        <SectionTitle emoji="📝">Dados Pessoais</SectionTitle>
        <Input label="Nome Completo" value={data.name} onChange={(v: any) => onChange('name', v)} required />
        <div className="grid grid-cols-2 gap-4">
            <Input label="RG" value={data.rg} onChange={(v: any) => onChange('rg', v)} />
            <Input label="CPF" value={data.cpf} onChange={(v: any) => onChange('cpf', v)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
            <Input label="Data de Nascimento" type="date" value={data.birthDate} onChange={(v: any) => onChange('birthDate', v)} />
            <RadioGroup label="Estado Civil" options={['Solteiro(a)', 'Casado(a)', 'Divorciado(a)', 'Viúvo(a)']} value={data.civilState} onChange={(v: any) => onChange('civilState', v)} />
        </div>
        <Input label="Endereço Completo" value={data.address} onChange={(v: any) => onChange('address', v)} />
        <div className="grid grid-cols-2 gap-4">
            <Input label="Telefone / Celular" value={data.phone} onChange={(v: any) => onChange('phone', v)} />
            <Input label="Email" type="email" value={data.email} onChange={(v: any) => onChange('email', v)} />
        </div>
        <Input label="Profissão / Cargo" value={data.profession} onChange={(v: any) => onChange('profession', v)} />
        <TextArea
            label="🎯 Queixa Principal - O que te trouxe até aqui?"
            value={data.complaint}
            onChange={(v: any) => onChange('complaint', v)}
            rows={5}
            helper="Descreva com suas palavras o que está te incomodando, o que você gostaria de mudar, o que espera da terapia..."
        />
    </div>
);

const StepPhase1 = ({ data, onChange }: any) => (
    <div className="space-y-6">
        <SectionTitle emoji="🏠">Fase 03 - Vida Atual</SectionTitle>

        <SubSection title="Relacionamentos">
            <TextArea label="É casada(o), solteira(o) ou divorciada(o)? Conte-nos mais." value={data.maritalDetails} onChange={(v: any) => onChange('maritalDetails', v)} />
            <TextArea label="Se é divorciada(o), qual foi o motivo e como você se sente?" value={data.partnerRelationship} onChange={(v: any) => onChange('partnerRelationship', v)} />
            <TextArea label="Número de filhos e como é seu relacionamento com eles" value={data.children} onChange={(v: any) => onChange('children', v)} />
            <TextArea label="Como você se sente em seu relacionamento com seu(sua) parceiro(a)?" value={data.homeEnvironment} onChange={(v: any) => onChange('homeEnvironment', v)} />
            <TextArea label="Como você se sente em sua casa, dentro do contexto familiar?" value={data.workEnvironment} onChange={(v: any) => onChange('workEnvironment', v)} />
        </SubSection>

        <SubSection title="Senso de Pertencimento">
            <YesNoQuestion label="Você se sente pertencendo ao Contexto Familiar?" value={data.belonging?.family ? 'Sim' : 'Não'} onChange={(v: any) => onChange('belonging', v === 'Sim', 'family')} />
            <TextArea label="Por quê?" value={data.belonging?.familyReason} onChange={(v: any) => onChange('belonging', v, 'familyReason')} rows={2} />

            <YesNoQuestion label="Você se sente pertencendo ao Contexto Social?" value={data.belonging?.social ? 'Sim' : 'Não'} onChange={(v: any) => onChange('belonging', v === 'Sim', 'social')} />
            <TextArea label="Por quê?" value={data.belonging?.socialReason} onChange={(v: any) => onChange('belonging', v, 'socialReason')} rows={2} />

            <YesNoQuestion label="Você se sente pertencendo ao Contexto Religioso?" value={data.belonging?.religious ? 'Sim' : 'Não'} onChange={(v: any) => onChange('belonging', v === 'Sim', 'religious')} />
            <TextArea label="Por quê?" value={data.belonging?.religiousReason} onChange={(v: any) => onChange('belonging', v, 'religiousReason')} rows={2} />
        </SubSection>

        <SubSection title="Frustrações">
            <p className="text-xs text-slate-500 mb-4">Você sente frustração em relação a:</p>
            {['Pais', 'Irmãos', 'Filhos', 'Profissão', 'Cônjuge', 'Vida Sexual'].map(item => (
                <TextArea key={item} label={item} value={data.frustrations?.[item]} onChange={(v: any) => onChange('frustrations', v, item)} rows={2} />
            ))}
        </SubSection>

        <SubSection title="Sexualidade">
            <Input label="Iniciou sua sexualidade com que idade?" value={data.sexuality?.firstTime} onChange={(v: any) => onChange('sexuality', v, 'firstTime')} />
            <RadioGroup label="Como foi sua primeira vez?" options={['Traumática', 'Normal', 'Boa', 'Satisfatória']} value={data.sexuality?.currentSatisfaction} onChange={(v: any) => onChange('sexuality', v, 'currentSatisfaction')} />
            <TextArea label="Tem tido algum problema em relação ao sexo?" value={data.sexuality?.problems} onChange={(v: any) => onChange('sexuality', v, 'problems')} />
            <RadioGroup label="O sexo para você é algo:" options={['Sem importância', 'Importante', 'Muito importante']} value={data.sexuality?.importance} onChange={(v: any) => onChange('sexuality', v, 'importance')} />
        </SubSection>

        <SubSection title="Saúde e Hábitos">
            <TextArea label="Algum trauma? Qual?" value={data.healthAndHabits?.traumas} onChange={(v: any) => onChange('healthAndHabits', v, 'traumas')} />
            <TextArea label="Alguma fobia? Qual?" value={data.healthAndHabits?.phobias} onChange={(v: any) => onChange('healthAndHabits', v, 'phobias')} />
            <TextArea label="Tem medo de alguma coisa? De quê?" value={data.healthAndHabits?.fears} onChange={(v: any) => onChange('healthAndHabits', v, 'fears')} />
            <TextArea label="Usa drogas? Quais e com que frequência?" value={data.healthAndHabits?.drugs} onChange={(v: any) => onChange('healthAndHabits', v, 'drugs')} />
            <TextArea label="Dores de cabeça? Com que frequência?" value={data.healthAndHabits?.headaches} onChange={(v: any) => onChange('healthAndHabits', v, 'headaches')} />
            <TextArea label="Insônia? Com que frequência?" value={data.healthAndHabits?.insomnia} onChange={(v: any) => onChange('healthAndHabits', v, 'insomnia')} />
            <TextArea label="Tem ideias suicidas? Descreva." value={data.healthAndHabits?.suicidalThoughts} onChange={(v: any) => onChange('healthAndHabits', v, 'suicidalThoughts')} helper="⚠️ Esta informação é muito importante para seu terapeuta" />
            <TextArea label="Usa bebidas alcoólicas? Com que frequência?" value={data.healthAndHabits?.alcohol} onChange={(v: any) => onChange('healthAndHabits', v, 'alcohol')} />
            <YesNoQuestion label="É fumante?" value={data.healthAndHabits?.smoking ? 'Sim' : 'Não'} onChange={(v: any) => onChange('healthAndHabits', v === 'Sim', 'smoking')} />
            <TextArea label="Está grávida? Quantas semanas?" value={data.healthAndHabits?.pregnancy} onChange={(v: any) => onChange('healthAndHabits', v, 'pregnancy')} />
            <RadioGroup label="Qual o seu nível de stress?" options={['Alto', 'Médio', 'Baixo']} value={data.healthAndHabits?.stressLevel} onChange={(v: any) => onChange('healthAndHabits', v, 'stressLevel')} />
            <TextArea label="Atualmente está tomando alguma medicação? Qual?" value={data.healthAndHabits?.medication} onChange={(v: any) => onChange('healthAndHabits', v, 'medication')} />
            <TextArea label="Já consultou algum tipo de psiquiatra ou psicólogo? Foi diagnosticada(o)?" value={data.healthAndHabits?.previousTherapy} onChange={(v: any) => onChange('healthAndHabits', v, 'previousTherapy')} />
        </SubSection>

        <SubSection title="Vida Social">
            <Input label="Quantos amigos você tem?" value={data.social?.friendsCount} onChange={(v: any) => onChange('social', v, 'friendsCount')} />
            <TextArea label="Qual seu passatempo preferido?" value={data.social?.hobbies} onChange={(v: any) => onChange('social', v, 'hobbies')} />
            <TextArea label="Qual a principal crença que as pessoas possuem em relação a você que mais se repete?" value={data.social?.externalBelief} onChange={(v: any) => onChange('social', v, 'externalBelief')} />
        </SubSection>

        <SubSection title="Reflexões">
            <TextArea label="Você se considera feliz? Por quê?" value={data.happiness} onChange={(v: any) => onChange('happiness', v)} />
            <TextArea label="Se pudesse mudar alguma coisa em você (modo de ser, agir, comportamento), o que mudaria?" value={data.desiredChanges} onChange={(v: any) => onChange('desiredChanges', v)} />
            <Input label="Defina o que é a vida em apenas uma frase" value={data.lifeDefinition} onChange={(v: any) => onChange('lifeDefinition', v)} />
        </SubSection>
    </div>
);

const StepPhase2 = ({ data, onChange }: any) => (
    <div className="space-y-6">
        <SectionTitle emoji="🧠">Fase 02 - Mental</SectionTitle>
        <p className="text-slate-400 text-sm mb-6">Quais são os tipos de pensamentos que você costuma alimentar em relação a cada área da sua vida?</p>

        <SubSection title="Pensamentos sobre Si Mesma(o)">
            <RadioGroup label="De maneira geral, seus pensamentos são:" options={['Positivos', 'Negativos']} value={data.selfThoughts?.includes('Positivo') ? 'Positivos' : data.selfThoughts?.includes('Negativo') ? 'Negativos' : ''} onChange={(v: any) => onChange('selfThoughts', v)} />
            <TextArea label="Quais exatamente?" value={data.selfThoughts} onChange={(v: any) => onChange('selfThoughts', v)} placeholder="Descreva os pensamentos que você tem sobre si mesmo(a)..." />
        </SubSection>

        <SubSection title="Pensamentos sobre sua Aparência Física">
            <RadioGroup label="São:" options={['Positivos', 'Negativos']} value={data.appearanceThoughts?.includes('Positivo') ? 'Positivos' : data.appearanceThoughts?.includes('Negativo') ? 'Negativos' : ''} onChange={(v: any) => onChange('appearanceThoughts', v)} />
            <TextArea label="Quais exatamente?" value={data.appearanceThoughts} onChange={(v: any) => onChange('appearanceThoughts', v)} />
        </SubSection>

        <SubSection title="Pensamentos sobre sua Competência Profissional">
            <RadioGroup label="São:" options={['Positivos', 'Negativos']} value={data.professionalThoughts?.includes('Positivo') ? 'Positivos' : data.professionalThoughts?.includes('Negativo') ? 'Negativos' : ''} onChange={(v: any) => onChange('professionalThoughts', v)} />
            <TextArea label="Quais exatamente?" value={data.professionalThoughts} onChange={(v: any) => onChange('professionalThoughts', v)} />
        </SubSection>

        <SubSection title="Pensamentos sobre sua Vida Emocional">
            <RadioGroup label="São:" options={['Positivos', 'Negativos']} value={data.emotionalThoughts?.includes('Positivo') ? 'Positivos' : data.emotionalThoughts?.includes('Negativo') ? 'Negativos' : ''} onChange={(v: any) => onChange('emotionalThoughts', v)} />
            <TextArea label="Quais exatamente?" value={data.emotionalThoughts} onChange={(v: any) => onChange('emotionalThoughts', v)} />
        </SubSection>

        <SubSection title="Pensamentos sobre sua Vida Sexual">
            <RadioGroup label="São:" options={['Positivos', 'Negativos']} value={data.sexualThoughts?.includes('Positivo') ? 'Positivos' : data.sexualThoughts?.includes('Negativo') ? 'Negativos' : ''} onChange={(v: any) => onChange('sexualThoughts', v)} />
            <TextArea label="Quais exatamente?" value={data.sexualThoughts} onChange={(v: any) => onChange('sexualThoughts', v)} />
        </SubSection>

        <SubSection title="Pensamentos sobre seu Passado">
            <RadioGroup label="São:" options={['Positivos', 'Negativos']} value={data.pastThoughts?.includes('Positivo') ? 'Positivos' : data.pastThoughts?.includes('Negativo') ? 'Negativos' : ''} onChange={(v: any) => onChange('pastThoughts', v)} />
            <TextArea label="Quais exatamente?" value={data.pastThoughts} onChange={(v: any) => onChange('pastThoughts', v)} />
        </SubSection>

        <SubSection title="Pensamentos sobre seu Futuro">
            <RadioGroup label="São:" options={['Positivos', 'Negativos']} value={data.futureThoughts?.includes('Positivo') ? 'Positivos' : data.futureThoughts?.includes('Negativo') ? 'Negativos' : ''} onChange={(v: any) => onChange('futureThoughts', v)} />
            <TextArea label="Quais exatamente?" value={data.futureThoughts} onChange={(v: any) => onChange('futureThoughts', v)} />
        </SubSection>

        <SubSection title="Visão Geral">
            <TextArea label="Qual sua visão sobre você?" value={data.selfVision} onChange={(v: any) => onChange('selfVision', v)} rows={4} helper="Descreva como você se enxerga de forma geral..." />
        </SubSection>
    </div>
);

const StepPhase3 = ({ data, onChange }: any) => (
    <div className="space-y-6">
        <SectionTitle emoji="👶">Fase 01 - Sua História (Infância)</SectionTitle>

        <SubSection title="Criação">
            <YesNoQuestion label="Você foi criado pelos pais?" value={data.raisedByParents ? 'Sim' : 'Não'} onChange={(v: any) => onChange('raisedByParents', v === 'Sim')} />
        </SubSection>

        <SubSection title="Relação com os Pais">
            <TextArea label="Como é/foi sua relação com seu PAI?" value={data.fatherDistancing} onChange={(v: any) => onChange('fatherDistancing', v)} rows={3} />
            <TextArea label="Como é/foi sua relação com sua MÃE?" value={data.motherDistancing} onChange={(v: any) => onChange('motherDistancing', v)} rows={3} />
            <YesNoQuestion label="Seus pais foram agressivos com você?" value={data.parentsAggression} onChange={(v: any) => onChange('parentsAggression', v)} />
            <RadioGroup label="Qual deles era o mais bravo?" options={['O Pai', 'A Mãe', 'Ambos', 'Nenhum']} value={data.parentsAggression} onChange={(v: any) => onChange('parentsAggression', v)} />
            <YesNoQuestion label="Usavam bebidas ou drogas?" value={data.parentsSubstanceAbuse ? 'Sim' : 'Não'} onChange={(v: any) => onChange('parentsSubstanceAbuse', v === 'Sim')} />
        </SubSection>

        <SubSection title="Relacionamento entre os Pais">
            <RadioGroup label="Como você descreveria o relacionamento entre seus pais?" options={['Excelente', 'Muito Bom', 'Bom', 'Regular', 'Péssimo']} value={data.parentsRelationshipQuality} onChange={(v: any) => onChange('parentsRelationshipQuality', v)} />
            <TextArea label="Por quê?" value={data.parentsPatternsRepetition} onChange={(v: any) => onChange('parentsPatternsRepetition', v)} helper="Explique sua resposta..." />
            <TextArea label="Quais aspectos do relacionamento deles se repetem na sua vida hoje?" value={data.parentsPatternsAvoidance} onChange={(v: any) => onChange('parentsPatternsAvoidance', v)} />
            <TextArea label="Quais características você está determinada(o) a NÃO repetir?" value={data.relationshipBelief} onChange={(v: any) => onChange('relationshipBelief', v)} />
        </SubSection>

        <SubSection title="Infância">
            <TextArea label="Na infância, era obrigada(o) a fazer algo que lhe desagradava?" value={data.forcedActivities} onChange={(v: any) => onChange('forcedActivities', v)} />
            <TextArea label="Lembra-se de algo que te magoou muito na infância?" value={data.childhoodHurts} onChange={(v: any) => onChange('childhoodHurts', v)} />
            <TextArea label="Teve perdas familiares ou de amigos na infância?" value={data.familyLosses} onChange={(v: any) => onChange('familyLosses', v)} />
            <TextArea label="O que te faz sentir tristeza ao relembrar do passado?" value={data.pastSadness} onChange={(v: any) => onChange('pastSadness', v)} />
            <TextArea label="Quando criança, tinha medo de quê?" value={data.childhoodFears} onChange={(v: any) => onChange('childhoodFears', v)} />
            <RadioGroup label="Como foi sua adolescência?" options={['Ruim', 'Boa', 'Ótima']} value={data.adolescence} onChange={(v: any) => onChange('adolescence', v)} />
        </SubSection>

        <SubSection title="Filosofia Familiar">
            <TextArea label="Qual era a filosofia da sua família em relação ao SUCESSO PROFISSIONAL?" value={data.familyPhilosophy?.success} onChange={(v: any) => onChange('familyPhilosophy', v, 'success')} />
            <TextArea label="Em relação ao DINHEIRO?" value={data.familyPhilosophy?.money} onChange={(v: any) => onChange('familyPhilosophy', v, 'money')} />
            <TextArea label="Em relação ao AMOR?" value={data.familyPhilosophy?.love} onChange={(v: any) => onChange('familyPhilosophy', v, 'love')} />
            <TextArea label="Em relação ao SEXO?" value={data.familyPhilosophy?.sex} onChange={(v: any) => onChange('familyPhilosophy', v, 'sex')} />
        </SubSection>

        <SubSection title="Amor e Pertencimento">
            <TextArea label="O que era para você ser uma 'boa menina' ou 'bom menino'? Descreva." value={data.goodChildConcept} onChange={(v: any) => onChange('goodChildConcept', v)} helper="Como você deveria se comportar para ser considerado 'bom'?" />
            <TextArea label="Como você deveria agir ou ser para ser amada(o)?" value={data.loveCondition} onChange={(v: any) => onChange('loveCondition', v)} helper="O que você precisava fazer para receber amor?" />
        </SubSection>

        <SubSection title="Irmãos e Escola">
            <TextArea label="Possui irmãos? Como é sua relação com eles?" value={data.siblings} onChange={(v: any) => onChange('siblings', v)} />
            <RadioGroup label="Você foi uma criança:" options={['Introvertida', 'Extrovertida']} value={data.introversion} onChange={(v: any) => onChange('introversion', v)} />
            <TextArea label="Tinha dificuldades de relacionamento na escola? Cite-as." value={data.schoolRelationships} onChange={(v: any) => onChange('schoolRelationships', v)} />
        </SubSection>

        <SubSection title="Fato Marcante">
            <TextArea label="Relate algum fato marcante da sua infância" value={data.strikingEvent} onChange={(v: any) => onChange('strikingEvent', v)} rows={4} helper="Pode ser algo bom ou ruim, que ficou gravado na sua memória..." />
        </SubSection>
    </div>
);

const StepPhase4 = ({ data, onChange }: any) => (
    <div className="space-y-6">
        <SectionTitle emoji="💜">Fase 04 - Emocional</SectionTitle>

        <SubSection title="Medos e Autopercepção">
            <TextArea label="Quais são seus maiores medos HOJE?" value={data.currentFears} onChange={(v: any) => onChange('currentFears', v)} />
            <TextArea label="O que você pensa a seu respeito?" value={data.selfConcept} onChange={(v: any) => onChange('selfConcept', v)} />
            <TextArea label="Como foi o seu primeiro relacionamento amoroso?" value={data.firstRelationship} onChange={(v: any) => onChange('firstRelationship', v)} />
        </SubSection>

        <SubSection title="Papel na Vida">
            <RadioGroup label="Se você avaliasse sua atuação na vida, qual papel mais caberia a você hoje?" options={['Vítima', 'Responsável']} value={data.lifeRole} onChange={(v: any) => onChange('lifeRole', v)} />
            <TextArea label="Qual seria o ganho secundário? (O que você ganha agindo assim?)" value={data.secondaryGain} onChange={(v: any) => onChange('secondaryGain', v)} helper="Às vezes, sem perceber, ganhamos algo ao manter um comportamento..." />
            <TextArea label="Em quais situações você desempenha o papel de vítima?" value={data.guilt} onChange={(v: any) => onChange('guilt', v)} />
            <TextArea label="Em quais situações você desempenha o papel de responsável?" value={data.anger} onChange={(v: any) => onChange('anger', v)} />
        </SubSection>

        <SubSection title="Personalidade">
            <RadioGroup label="Nos relacionamentos e na vida, você prefere ser:" options={['Dominante', 'Submisso(a)']} value={data.pressures} onChange={(v: any) => onChange('pressures', v)} />
            <TextArea label="Quem deve ser punido por problemas que ocorrem com você? Ou quem é o culpado?" value={data.inferiority} onChange={(v: any) => onChange('inferiority', v)} />
            <YesNoQuestion label="Sente raiva ou rancor de alguém?" value={data.anger} onChange={(v: any) => onChange('anger', v)} />
            <YesNoQuestion label="Sente-se pressionada(o) atualmente?" value={data.pressures} onChange={(v: any) => onChange('pressures', v)} />
            <YesNoQuestion label="Você se acha uma pessoa controladora?" value={data.inferiority} onChange={(v: any) => onChange('inferiority', v)} />
            <YesNoQuestion label="Sente-se inferior aos outros?" value={data.inferiority} onChange={(v: any) => onChange('inferiority', v)} />
            <RadioGroup label="Você é:" options={['Audaciosa(o) - corre atrás', 'Auto protetor(a) - se poupa']} value={data.audacity} onChange={(v: any) => onChange('audacity', v)} />
            <TextArea label="Existe algo que te faz sentir culpada(o)? O que exatamente?" value={data.guilt} onChange={(v: any) => onChange('guilt', v)} />
        </SubSection>

        <SubSection title="🗺️ Mapa de Emoções">
            <p className="text-sm text-slate-400 mb-4">Classifique a intensidade de cada sentimento na sua vida HOJE:</p>
            <div className="bg-slate-800/50 p-4 rounded-xl">
                {[
                    'Raiva', 'Medo de algo concreto', 'Medos vagos', 'Culpa', 'Revolta',
                    'Medo de perder o controle', 'Tristeza', 'Mágoa', 'Orgulho', 'Ódio',
                    'Egoísmo', 'Ansiedade', 'Intolerância', 'Submissão', 'Indecisão',
                    'Desespero', 'Desânimo', 'Covardia', 'Egocentrismo', 'Ciúme',
                    'Frustração', 'Nostalgia', 'Cansaço', 'Impaciência', 'Angústia',
                    'Timidez', 'Apatia', 'Ressentimento', 'Solidão', 'Autoritarismo'
                ].map(emo => (
                    <div key={emo} className="mb-3 flex items-center justify-between border-b border-slate-700 pb-2">
                        <span className="text-sm font-medium text-slate-300">{emo}</span>
                        <div className="flex gap-1">
                            {['nenhuma', 'pouca', 'média', 'muita'].map(val => (
                                <button
                                    key={val}
                                    type="button"
                                    onClick={() => onChange('emotionalMap', val, emo)}
                                    className={`text-[10px] uppercase font-bold px-2 py-1 rounded border transition-all ${data.emotionalMap?.[emo] === val
                                        ? val === 'muita' ? 'bg-rose-500 text-white border-rose-400'
                                            : val === 'média' ? 'bg-amber-500 text-white border-amber-400'
                                                : val === 'pouca' ? 'bg-teal-500 text-white border-teal-400'
                                                    : 'bg-slate-600 text-white border-slate-500'
                                        : 'bg-slate-800 text-slate-500 border-slate-700 hover:border-slate-600'
                                        }`}
                                >
                                    {val}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </SubSection>
    </div>
);

const StepPhotos = ({ photos, onUpload, onRemove }: any) => (
    <div className="space-y-6">
        <SectionTitle emoji="📷">Fotos para Análise Corporal</SectionTitle>
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 text-center">
            <Camera className="w-12 h-12 text-teal-400 mx-auto mb-4" />
            <p className="text-slate-300 font-bold mb-2">Adicionar Fotos de Corpo</p>
            <p className="text-xs text-slate-500 mb-6 max-w-sm mx-auto">
                Por favor, envie fotos de corpo inteiro: <strong>Frente, Costas e Perfil</strong>.
                Use roupas justas (ex: roupa de ginástica) para melhor análise.
            </p>

            <label className="inline-flex items-center gap-2 cursor-pointer bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 px-6 rounded-lg transition-colors shadow-lg">
                <Upload className="w-5 h-5" />
                Selecionar Fotos
                <input type="file" multiple accept="image/*" onChange={onUpload} className="hidden" />
            </label>
        </div>

        {photos.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
                {photos.map((photo: string, idx: number) => (
                    <div key={idx} className="relative aspect-[3/4] bg-slate-800 rounded-lg overflow-hidden group">
                        <img src={photo} className="w-full h-full object-cover" alt="Upload" />
                        <button
                            onClick={() => onRemove(idx)}
                            className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            ✕
                        </button>
                    </div>
                ))}
            </div>
        )}
        <p className="text-center text-xs text-slate-500 mt-4">
            {photos.length} fotos selecionadas.
        </p>
    </div>
);

export default PatientAnamnesisView;
