import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

const registrationSchema = z.object({
    name: z.string().trim().min(3, "Name must be at least 3 characters"),
    email: z.string().trim().email("Please enter a valid email address"),
    age: z.preprocess(
        (value) => (value === "" || value == null ? undefined : Number(value)),
        z
            .number({ error: "Age must be a number" })
            .int("Age must be a whole number")
            .positive("Age must be greater than 0"),
    ),
    password: z.string().min(8, "Password must be at least 8 characters"),
});

function FormComponent() {
    const [submittedStudent, setSubmittedStudent] = useState(null);
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(registrationSchema),
        defaultValues: { name: "", email: "", age: "", password: "" },
    });

    const onSubmit = ({ name, email, age }) => {
        setSubmittedStudent({ name, email, age });
    };

    return (
        <main className="registration-page">
            <section className="registration-card" aria-labelledby="registration-title">
                <div className="registration-heading">
                    <span className="registration-eyebrow">STUDENT PORTAL</span>
                    <h1 id="registration-title">Student registration</h1>
                    <p>Enter your details below to create your student profile.</p>
                </div>

                <form className="registration-form" onSubmit={handleSubmit(onSubmit)} noValidate>
                    <div className="form-field">
                        <label htmlFor="name">Full name</label>
                        <input
                            id="name"
                            type="text"
                            autoComplete="name"
                            placeholder="e.g. Alex Morgan"
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={errors.name ? "name-error" : undefined}
                            {...register("name")}
                        />
                        {errors.name && <p className="field-error" id="name-error" role="alert">{errors.name.message}</p>}
                    </div>

                    <div className="form-field">
                        <label htmlFor="email">Email address</label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? "email-error" : undefined}
                            {...register("email")}
                        />
                        {errors.email && <p className="field-error" id="email-error" role="alert">{errors.email.message}</p>}
                    </div>

                    <div className="form-field">
                        <label htmlFor="age">Age</label>
                        <input
                            id="age"
                            type="number"
                            min="1"
                            step="1"
                            inputMode="numeric"
                            placeholder="Enter your age"
                            aria-invalid={Boolean(errors.age)}
                            aria-describedby={errors.age ? "age-error" : undefined}
                            {...register("age")}
                        />
                        {errors.age && <p className="field-error" id="age-error" role="alert">{errors.age.message}</p>}
                    </div>

                    <div className="form-field">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            autoComplete="new-password"
                            placeholder="At least 8 characters"
                            aria-invalid={Boolean(errors.password)}
                            aria-describedby={errors.password ? "password-error" : undefined}
                            {...register("password")}
                        />
                        {errors.password && <p className="field-error" id="password-error" role="alert">{errors.password.message}</p>}
                    </div>

                    <button className="registration-submit" type="submit">Register student</button>
                </form>

                {submittedStudent && (
                    <section className="registration-result" aria-live="polite">
                        <h2>Registration successful</h2>
                        <p><strong>Name:</strong> {submittedStudent.name}</p>
                        <p><strong>Email:</strong> {submittedStudent.email}</p>
                        <p><strong>Age:</strong> {submittedStudent.age}</p>
                    </section>
                )}
            </section>
        </main>
    );
}

export default FormComponent;
