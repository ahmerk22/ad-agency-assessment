import { useMemo, useState } from "react";
import jsPDF from "jspdf";

const initialForm = {
    clientName: "",
    industry: "",
    website: "",
    competitors: "",
    objective: "awareness",
    targetAudience: "",
    budget: "",
    tone: "",
    imageryStyle: "",
    colorDirection: "",
    dosAndDonts: "",
};

const steps = [
    "Client Details",
    "Campaign Objective",
    "Creative Preferences",
    "Review & Submit",
];

function BriefBuilder() {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [aiResult, setAiResult] = useState(null);
    const [errors, setErrors] = useState({});
    const [form, setForm] = useState(initialForm);

    const updateField = (field, value) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [field]: "",
        }));
    };

    const validateStep = () => {
        const nextErrors = {};

        if (step === 1) {
            if (!form.clientName.trim()) nextErrors.clientName = "Client name is required";
            if (!form.industry.trim()) nextErrors.industry = "Industry is required";
            if (!form.website.trim()) nextErrors.website = "Website is required";
            if (!form.competitors.trim()) nextErrors.competitors = "Competitors are required";
        }

        if (step === 2) {
            if (!form.objective.trim()) nextErrors.objective = "Objective is required";
            if (!form.targetAudience.trim()) nextErrors.targetAudience = "Target audience is required";
            if (!form.budget.toString().trim()) nextErrors.budget = "Budget is required";
        }

        if (step === 3) {
            if (!form.tone.trim()) nextErrors.tone = "Tone is required";
            if (!form.imageryStyle.trim()) nextErrors.imageryStyle = "Imagery style is required";
            if (!form.colorDirection.trim()) nextErrors.colorDirection = "Color direction is required";
            if (!form.dosAndDonts.trim()) nextErrors.dosAndDonts = "Do's and don'ts are required";
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const nextStep = () => {
        if (!validateStep()) return;
        setStep((prev) => Math.min(prev + 1, 4));
    };

    const prevStep = () => {
        setStep((prev) => Math.max(prev - 1, 1));
    };

    const promptPayload = useMemo(() => {
        return {
            client_details: {
                name: form.clientName,
                industry: form.industry,
                website: form.website,
                competitors: form.competitors,
            },
            campaign: {
                objective: form.objective,
                target_audience: form.targetAudience,
                budget: form.budget,
            },
            creative_preferences: {
                tone: form.tone,
                imagery_style: form.imageryStyle,
                color_direction: form.colorDirection,
                dos_and_donts: form.dosAndDonts,
            },
        };
    }, [form]);

    const handleSubmit = async () => {
        if (!validateStep()) return;

        setLoading(true);

        try {
            const response = await fetch("http://localhost:5001/generate/copy", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    product: `${form.clientName} campaign in ${form.industry}`,
                    tone: form.tone,
                    platform: "creative-brief",
                    word_limit: 120,
                    brief: promptPayload,
                }),
            });

            const data = await response.json();

            const formatted = {
                campaignTitle: `${form.clientName} ${capitalize(form.objective)} Campaign`,
                headlines: [
                    data.headline || "Own the moment with a bold new campaign",
                    `Reach ${form.targetAudience} with precision`,
                    `Turn awareness into action for ${form.clientName}`,
                ],
                toneGuide: form.tone,
                channels: [
                    { name: "Meta Ads", allocation: "35%" },
                    { name: "Google Ads", allocation: "30%" },
                    { name: "TikTok", allocation: "20%" },
                    { name: "YouTube", allocation: "15%" },
                ],
                visualDirection: `Create a hero image concept using ${form.imageryStyle} visuals with ${form.colorDirection} color treatment. Keep the message focused on ${form.objective} and align with these guidance notes: ${form.dosAndDonts}.`,
                body: data.body || "AI-generated creative direction body will appear here.",
                cta: data.cta || "Learn More",
            };

            setAiResult(formatted);
        } catch (error) {
            setAiResult({
                campaignTitle: `${form.clientName} ${capitalize(form.objective)} Campaign`,
                headlines: [
                    "Launch a high-impact creative concept",
                    "Drive stronger audience engagement",
                    "Build a memorable campaign direction",
                ],
                toneGuide: form.tone,
                channels: [
                    { name: "Meta Ads", allocation: "35%" },
                    { name: "Google Ads", allocation: "30%" },
                    { name: "TikTok", allocation: "20%" },
                    { name: "YouTube", allocation: "15%" },
                ],
                visualDirection: `Create a hero image concept using ${form.imageryStyle} visuals with ${form.colorDirection} color treatment.`,
                body: "Fallback AI output used because the microservice response was unavailable.",
                cta: "Learn More",
            });
        } finally {
            setLoading(false);
        }
    };

    const exportPDF = () => {
        if (!aiResult) {
            alert("Generate the brief first.");
            return;
        }

        try {
            const pdf = new jsPDF("p", "mm", "a4");
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const margin = 15;
            const maxWidth = pageWidth - margin * 2;

            let y = 20;

            const addTitle = (text) => {
                if (y > pageHeight - 20) {
                    pdf.addPage();
                    y = 20;
                }
                pdf.setFont("helvetica", "bold");
                pdf.setFontSize(18);
                pdf.text(text, margin, y);
                y += 10;
            };

            const addSectionHeading = (text) => {
                if (y > pageHeight - 20) {
                    pdf.addPage();
                    y = 20;
                }
                pdf.setFont("helvetica", "bold");
                pdf.setFontSize(12);
                pdf.text(text, margin, y);
                y += 7;
            };

            const addParagraph = (text) => {
                pdf.setFont("helvetica", "normal");
                pdf.setFontSize(11);

                const lines = pdf.splitTextToSize(String(text || "-"), maxWidth);

                lines.forEach((line) => {
                    if (y > pageHeight - 15) {
                        pdf.addPage();
                        y = 20;
                    }
                    pdf.text(line, margin, y);
                    y += 6;
                });

                y += 2;
            };

            const addBulletList = (items) => {
                items.forEach((item) => {
                    const lines = pdf.splitTextToSize(`• ${item}`, maxWidth);
                    lines.forEach((line) => {
                        if (y > pageHeight - 15) {
                            pdf.addPage();
                            y = 20;
                        }
                        pdf.setFont("helvetica", "normal");
                        pdf.setFontSize(11);
                        pdf.text(line, margin, y);
                        y += 6;
                    });
                });
                y += 2;
            };

            addTitle("Creative Brief");

            addSectionHeading("Client Information");
            addParagraph(`Client Name: ${form.clientName}`);
            addParagraph(`Industry: ${form.industry}`);
            addParagraph(`Website: ${form.website}`);
            addParagraph(`Competitors: ${form.competitors}`);

            addSectionHeading("Campaign Strategy");
            addParagraph(`Objective: ${capitalize(form.objective)}`);
            addParagraph(`Target Audience: ${form.targetAudience}`);
            addParagraph(`Budget: ${form.budget}`);

            addSectionHeading("Creative Preferences");
            addParagraph(`Tone: ${form.tone}`);
            addParagraph(`Imagery Style: ${form.imageryStyle}`);
            addParagraph(`Color Direction: ${form.colorDirection}`);
            addParagraph(`Do's and Don'ts: ${form.dosAndDonts}`);

            addSectionHeading("Campaign Title Suggestion");
            addParagraph(aiResult.campaignTitle);

            addSectionHeading("Headline Options");
            addBulletList(aiResult.headlines);

            addSectionHeading("Tone of Voice Guide");
            addParagraph(aiResult.toneGuide);

            addSectionHeading("Recommended Channels");
            addBulletList(
                aiResult.channels.map((channel) => `${channel.name} — ${channel.allocation}`)
            );

            addSectionHeading("Key Visual Direction");
            addParagraph(aiResult.visualDirection);

            addSectionHeading("AI Copy Body");
            addParagraph(aiResult.body);

            addSectionHeading("CTA");
            addParagraph(aiResult.cta);

            pdf.save("creative-brief.pdf");
        } catch (error) {
            console.error("PDF export failed:", error);
            alert("PDF export failed.");
        }
    };

    return (
        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-slate-900">
            <div className="mb-6">
                <h2 className="text-2xl font-bold">AI Brief Builder</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Create a structured campaign brief in 4 guided steps.
                </p>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                {steps.map((label, index) => {
                    const current = index + 1;
                    const active = current === step;
                    const complete = current < step;

                    return (
                        <div
                            key={label}
                            className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
                                active
                                    ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900"
                                    : complete
                                        ? "border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-300"
                                        : "border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                        >
                            {current}. {label}
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
                    {step === 1 && (
                        <div className="space-y-4">
                            <InputField
                                label="Client Name"
                                value={form.clientName}
                                onChange={(value) => updateField("clientName", value)}
                                error={errors.clientName}
                                placeholder="Lumiere Skincare"
                            />
                            <InputField
                                label="Industry"
                                value={form.industry}
                                onChange={(value) => updateField("industry", value)}
                                error={errors.industry}
                                placeholder="Beauty"
                            />
                            <InputField
                                label="Website"
                                value={form.website}
                                onChange={(value) => updateField("website", value)}
                                error={errors.website}
                                placeholder="https://example.com"
                            />
                            <TextAreaField
                                label="Key Competitors"
                                value={form.competitors}
                                onChange={(value) => updateField("competitors", value)}
                                error={errors.competitors}
                                placeholder="Competitor A, Competitor B, Competitor C"
                            />
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-medium">Campaign Objective</label>
                                <select
                                    value={form.objective}
                                    onChange={(e) => updateField("objective", e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none dark:border-slate-700 dark:bg-slate-800"
                                >
                                    <option value="awareness">Awareness</option>
                                    <option value="consideration">Consideration</option>
                                    <option value="conversion">Conversion</option>
                                </select>
                                {errors.objective && <ErrorText text={errors.objective} />}
                            </div>

                            <TextAreaField
                                label="Target Audience"
                                value={form.targetAudience}
                                onChange={(value) => updateField("targetAudience", value)}
                                error={errors.targetAudience}
                                placeholder="Women aged 24-35 interested in skincare and beauty"
                            />

                            <InputField
                                label="Budget"
                                value={form.budget}
                                onChange={(value) => updateField("budget", value)}
                                error={errors.budget}
                                placeholder="50000"
                            />
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-4">
                            <InputField
                                label="Tone"
                                value={form.tone}
                                onChange={(value) => updateField("tone", value)}
                                error={errors.tone}
                                placeholder="Bold, premium, modern"
                            />
                            <InputField
                                label="Imagery Style"
                                value={form.imageryStyle}
                                onChange={(value) => updateField("imageryStyle", value)}
                                error={errors.imageryStyle}
                                placeholder="Minimal, editorial, product-focused"
                            />
                            <InputField
                                label="Color Direction"
                                value={form.colorDirection}
                                onChange={(value) => updateField("colorDirection", value)}
                                error={errors.colorDirection}
                                placeholder="Warm neutrals with gold highlights"
                            />
                            <TextAreaField
                                label="Do's and Don'ts"
                                value={form.dosAndDonts}
                                onChange={(value) => updateField("dosAndDonts", value)}
                                error={errors.dosAndDonts}
                                placeholder="Do highlight benefits. Don't use cluttered visuals."
                            />
                        </div>
                    )}

                    {step === 4 && (
                        <div className="space-y-4">
                            <ReviewRow label="Client" value={form.clientName} />
                            <ReviewRow label="Industry" value={form.industry} />
                            <ReviewRow label="Website" value={form.website} />
                            <ReviewRow label="Competitors" value={form.competitors} />
                            <ReviewRow label="Objective" value={form.objective} />
                            <ReviewRow label="Target Audience" value={form.targetAudience} />
                            <ReviewRow label="Budget" value={form.budget} />
                            <ReviewRow label="Tone" value={form.tone} />
                            <ReviewRow label="Imagery Style" value={form.imageryStyle} />
                            <ReviewRow label="Color Direction" value={form.colorDirection} />
                            <ReviewRow label="Do's and Don'ts" value={form.dosAndDonts} />
                        </div>
                    )}

                    <div className="mt-6 flex flex-wrap gap-3">
                        {step > 1 && (
                            <button
                                onClick={prevStep}
                                className="rounded-xl bg-slate-100 px-4 py-2 font-medium dark:bg-slate-800"
                            >
                                Back
                            </button>
                        )}

                        {step < 4 && (
                            <button
                                onClick={nextStep}
                                className="rounded-xl bg-slate-900 px-4 py-2 font-medium text-white dark:bg-white dark:text-slate-900"
                            >
                                Next
                            </button>
                        )}

                        {step === 4 && (
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="rounded-xl bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-60 dark:bg-white dark:text-slate-900"
                            >
                                {loading ? "Generating..." : "Generate Brief"}
                            </button>
                        )}
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
                    <h3 className="mb-4 text-xl font-bold">AI Output Preview</h3>

                    {!aiResult ? (
                        <div className="rounded-2xl bg-slate-50 p-5 text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            Complete all four steps and generate your creative brief. The output will appear here in a print-ready format.
                        </div>
                    ) : (
                        <div className="space-y-5">
                            <SectionBlock title="Campaign Title Suggestion">
                                <p className="text-lg font-semibold">{aiResult.campaignTitle}</p>
                            </SectionBlock>

                            <SectionBlock title="Headline Options">
                                <ul className="list-disc space-y-2 pl-5">
                                    {aiResult.headlines.map((headline, index) => (
                                        <li key={index}>{headline}</li>
                                    ))}
                                </ul>
                            </SectionBlock>

                            <SectionBlock title="Tone of Voice Guide">
                                <p>{aiResult.toneGuide}</p>
                            </SectionBlock>

                            <SectionBlock title="Recommended Channels">
                                <div className="space-y-2">
                                    {aiResult.channels.map((channel, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800"
                                        >
                                            <span>{channel.name}</span>
                                            <span className="font-semibold">{channel.allocation}</span>
                                        </div>
                                    ))}
                                </div>
                            </SectionBlock>

                            <SectionBlock title="Key Visual Direction">
                                <p>{aiResult.visualDirection}</p>
                            </SectionBlock>

                            <SectionBlock title="AI Copy Body">
                                <p>{aiResult.body}</p>
                            </SectionBlock>

                            <SectionBlock title="CTA">
                                <p className="font-semibold">{aiResult.cta}</p>
                            </SectionBlock>

                            <button
                                onClick={exportPDF}
                                className="rounded-xl bg-slate-900 px-4 py-2 font-medium text-white dark:bg-white dark:text-slate-900"
                            >
                                Export as PDF
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function InputField({ label, value, onChange, error, placeholder }) {
    return (
        <div>
            <label className="mb-2 block text-sm font-medium">{label}</label>
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none dark:border-slate-700 dark:bg-slate-800"
            />
            {error && <ErrorText text={error} />}
        </div>
    );
}

function TextAreaField({ label, value, onChange, error, placeholder }) {
    return (
        <div>
            <label className="mb-2 block text-sm font-medium">{label}</label>
            <textarea
                rows="4"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none dark:border-slate-700 dark:bg-slate-800"
            />
            {error && <ErrorText text={error} />}
        </div>
    );
}

function ErrorText({ text }) {
    return <p className="mt-1 text-sm text-red-500">{text}</p>;
}

function ReviewRow({ label, value }) {
    return (
        <div className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800">
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {label}
            </p>
            <p className="mt-1 font-medium">{value || "-"}</p>
        </div>
    );
}

function SectionBlock({ title, children }) {
    return (
        <div>
            <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {title}
            </h4>
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">{children}</div>
        </div>
    );
}

function capitalize(value) {
    if (!value) return "";
    return value.charAt(0).toUpperCase() + value.slice(1);
}

export default BriefBuilder;