/**
 * Email Notification Service
 * 
 * Handles sending emails using Nodemailer.
 * Configure EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS in .env
 */

import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create email transporter
let transporter = null;

/**
 * Initialize email transporter
 * @returns {Object} Nodemailer transporter
 */
function getTransporter() {
  if (transporter) {
    return transporter;
  }

  // Check if email is configured
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('⚠️  Email not configured. Email notifications will be disabled.');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: process.env.EMAIL_PORT === '465', // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  return transporter;
}

/**
 * Send an email
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} html - Email HTML content
 * @param {string} text - Email plain text content (optional)
 * @returns {Promise} Send result
 */
async function sendEmail(to, subject, html, text = null) {
  const emailTransporter = getTransporter();
  
  if (!emailTransporter) {
    console.log('📧 Email not sent (not configured):', { to, subject });
    return { success: false, message: 'Email not configured' };
  }

  try {
    const info = await emailTransporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      text: text || html.replace(/<[^>]*>/g, ''), // Strip HTML if no text provided
      html,
    });

    console.log('📧 Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Send resource approval notification
 * @param {string} userEmail - User email
 * @param {string} resourceTitle - Resource title
 * @param {number} points - Points awarded
 */
async function sendResourceApprovedEmail(userEmail, resourceTitle, points) {
  const subject = 'Your Resource Has Been Approved! 🎉';
  const html = `
    <h2>Great News!</h2>
    <p>Your resource "<strong>${resourceTitle}</strong>" has been approved by the admin.</p>
    <p>You have been awarded <strong>${points} points</strong>!</p>
    <p>Keep up the great work!</p>
    <br>
    <p>Best regards,<br>GDSC Team</p>
  `;

  return await sendEmail(userEmail, subject, html);
}

/**
 * Send new assignment notification
 * @param {string} userEmail - User email
 * @param {string} courseTitle - Course title
 * @param {string} assignmentTitle - Assignment title
 */
async function sendNewAssignmentEmail(userEmail, courseTitle, assignmentTitle) {
  const subject = 'New Assignment Available! 📝';
  const html = `
    <h2>New Assignment</h2>
    <p>A new assignment has been posted in the course "<strong>${courseTitle}</strong>".</p>
    <p><strong>Assignment:</strong> ${assignmentTitle}</p>
    <p><a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/app/courses">View Assignment</a></p>
    <br>
    <p>Best regards,<br>GDSC Team</p>
  `;

  return await sendEmail(userEmail, subject, html);
}

/**
 * Send new course notification
 * @param {string} userEmail - User email
 * @param {string} courseTitle - Course title
 */
async function sendNewCourseEmail(userEmail, courseTitle) {
  const subject = 'New Course Available! 🎓';
  const html = `
    <h2>New Course Published</h2>
    <p>A new course "<strong>${courseTitle}</strong>" is now available!</p>
    <p><a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/app/courses">View Course</a></p>
    <br>
    <p>Best regards,<br>GDSC Team</p>
  `;

  return await sendEmail(userEmail, subject, html);
}

/**
 * Send badge unlocked notification
 * @param {string} userEmail - User email
 * @param {string} badgeName - Badge name
 * @param {string} badgeDescription - Badge description
 */
async function sendBadgeUnlockedEmail(userEmail, badgeName, badgeDescription) {
  const subject = 'Badge Unlocked! 🏆';
  const html = `
    <h2>Congratulations!</h2>
    <p>You've unlocked a new badge: <strong>${badgeName}</strong></p>
    <p>${badgeDescription}</p>
    <p><a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/app/profile">View Your Profile</a></p>
    <br>
    <p>Best regards,<br>GDSC Team</p>
  `;

  return await sendEmail(userEmail, subject, html);
}

export {
  sendEmail,
  sendResourceApprovedEmail,
  sendNewAssignmentEmail,
  sendNewCourseEmail,
  sendBadgeUnlockedEmail,
};

