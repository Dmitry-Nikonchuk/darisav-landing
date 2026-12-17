"use client";
import Image from "next/image";
import type { AdditionalCourse } from "@/lib/additional-courses";
import type { SiteCopy } from "@/lib/site-copy";

export default function AdditionalCourseCard({ course, copy }: { course: AdditionalCourse; copy: SiteCopy }) {
  const sections = [["description", copy.courseDescriptionTitle], ["benefits", copy.courseBenefitsTitle], ["program", copy.courseProgram], ["tariffs", copy.courseTariffs], ["faq", copy.courseFaq], ["reviews", copy.navReviews]] as const;
  return <article className="course-card course-card-base">
    {course.image && <div className="course-card-image"><Image src={course.image} alt={course.imageAlt} fill unoptimized sizes="(max-width: 760px) 100vw, 50vw" className="cover-image" /></div>}
    <div className="course-card-content"><h3>{course.title}</h3>{course.subtitle && <p className="course-card-subtitle">{course.subtitle}</p>}
      <details><summary>{copy.courseMore}</summary>{sections.map(([key, title]) => course[key] && <section key={key} style={{ marginTop: "1rem" }}><h4>{title}</h4><p style={{ whiteSpace: "pre-line" }}>{course[key]}</p></section>)}
        {course.photos.length > 0 && <section className="additional-course-gallery"><h4>{copy.courseWorks}</h4><div className="additional-course-gallery-grid">{course.photos.map((photo, index) => <a href={photo.src} key={`${photo.src}-${index}`} target="_blank" rel="noopener noreferrer" aria-label={`${copy.courseGalleryOpen}: ${index + 1}`}><Image src={photo.src} alt={photo.alt} width={320} height={320} unoptimized /></a>)}</div></section>}
      </details>
      {course.bookingUrl && <a className="course-card-price course-card-buy" href={course.bookingUrl} target="_blank" rel="noopener noreferrer">{copy.courseBookingLink}</a>}
    </div>
  </article>;
}
